package com.nacho.vocably.assist;

import android.accessibilityservice.AccessibilityService;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.content.SharedPreferences;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.ViewConfiguration;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import android.widget.TextView;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.List;

import com.nacho.vocably.AppLanguage;
import com.nacho.vocably.ProcessTextActivity;
import com.nacho.vocably.R;

/**
 * Botón flotante de Vocably: aparece arriba del campo donde estás escribiendo, en cualquier app (WhatsApp y X
 * no muestran «Corregir con Vocably» en su menú de texto). Al tocarlo abre la ventanita de ProcessTextActivity
 * con lo escrito y, si elegís «Reemplazar», cambia el texto del campo.
 *
 * Es un servicio de accesibilidad porque es la única forma de leer y cambiar el texto de otra app. Solo mira
 * el campo que tiene el cursor, y solo saca el texto del celular cuando tocás el botón.
 */
public class VocablyAssistService extends AccessibilityService {

    /** Largo máximo que maneja la ventanita (ProcessTextActivity.MAX_CHARS). */
    private static final int MAX_CHARS = 2000;
    private static final long SETTLE_MS = 200;

    private static VocablyAssistService instance;

    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable refresh = this::refresh;
    private WindowManager windows;
    private TextView button;
    private WindowManager.LayoutParams place;
    private boolean shown;
    /** App donde se escondió el botón con un toque largo; vuelve al cambiar de app o vaciar el campo. */
    private String hiddenIn;

    /** Dónde va el botón: distancia al borde derecho y cuánto más arriba que el campo. Se guarda al arrastrarlo. */
    private static final String PREFS = "vocably_assist";
    private static final String KEY_GAP_RIGHT = "gap_right";
    private static final String KEY_ABOVE_FIELD = "above_field";
    private int gapRight, aboveField, fieldTop;
    private float downX, downY;
    private int startX, startY;
    private boolean dragging, held;
    private final Runnable holdToHide = this::hideHere;

    /** El campo y el tramo de texto que se mandó a la ventanita, para reemplazarlo después. */
    private AccessibilityNodeInfo target;
    private String targetText;
    private int targetStart, targetEnd;
    private String targetPackage;
    /** Lo que falta poner en el campo, y por cuál intento va. */
    private String pending;
    private int attempt;
    private final Runnable retry = this::tryReplace;
    /** Esperas entre intentos: lo que tarda la ventanita en irse y la otra app en volver al frente. */
    private static final long[] RETRY_MS = {250, 400, 700, 1200};
    private static final int SEARCH_NODES = 600;

    /** Si el botón flotante está activado en Ajustes → Accesibilidad. */
    public static boolean isEnabled(Context context) {
        return enabledIn(Settings.Secure.getString(context.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES),
                new ComponentName(context, VocablyAssistService.class));
    }

    /** Si el servicio figura en la lista de servicios de accesibilidad activados (separados por «:»). */
    static boolean enabledIn(String services, ComponentName service) {
        if (services == null) return false;
        for (String item : services.split(":")) {
            if (service.equals(ComponentName.unflattenFromString(item))) return true;
        }
        return false;
    }

    /**
     * Abre el ajuste donde se activa el botón: si el celu lo permite, directo en la pantalla de «Vocably: botón
     * flotante»; si no, en la lista de Accesibilidad con ese renglón resaltado.
     */
    public static void openSettings(Context context) {
        String service = new ComponentName(context, VocablyAssistService.class).flattenToString();
        Intent direct = new Intent("android.settings.ACCESSIBILITY_DETAILS_SETTINGS")
                .putExtra(Intent.EXTRA_COMPONENT_NAME, service)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            context.startActivity(direct);
            return;
        } catch (RuntimeException e) {
            // Ese atajo no existe en este celu.
        }
        Bundle highlight = new Bundle();
        highlight.putString(":settings:fragment_args_key", service);
        Intent list = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
                .putExtra(":settings:fragment_args_key", service)
                .putExtra(":settings:show_fragment_args", highlight)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            context.startActivity(list);
        } catch (RuntimeException e) {
            // Sin pantalla de accesibilidad: no hay nada que abrir.
        }
    }

    /** Abre la ficha de Vocably en Ajustes: ahí está «Permitir ajustes restringidos» (tres puntitos). */
    public static void openAppSettings(Context context) {
        try {
            context.startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", context.getPackageName(), null))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } catch (RuntimeException e) {
            // Sin esa pantalla.
        }
    }

    /** Vale la pena ofrecer el botón: hay algo escrito, con letras, y entra en la ventanita. */
    public static boolean worthShowing(CharSequence text) {
        if (text == null) return false;
        String trimmed = text.toString().trim();
        if (trimmed.length() < 3 || trimmed.length() > MAX_CHARS) return false;
        for (int i = 0; i < trimmed.length(); i++) if (Character.isLetter(trimmed.charAt(i))) return true;
        return false;
    }

    /** El texto del campo con el tramo [start, end) cambiado por el nuevo. */
    public static String compose(String full, int start, int end, String fresh) {
        int from = Math.max(0, Math.min(start, full.length()));
        int to = Math.max(from, Math.min(end, full.length()));
        return full.substring(0, from) + fresh + full.substring(to);
    }

    /**
     * Dónde está, en lo que el campo tiene ahora, el tramo que se mandó a la ventanita: el mismo lugar si el
     * campo no cambió; si cambió, donde siga apareciendo ese tramo (lo más cerca posible de donde estaba).
     * null si ya no está: ahí no se pisa nada.
     */
    static int[] rangeIn(String now, String sent, int start, int end) {
        if (now == null || sent == null) return null;
        int from = Math.max(0, Math.min(start, sent.length()));
        int to = Math.max(from, Math.min(end, sent.length()));
        if (now.equals(sent)) return new int[] {from, to};
        String piece = sent.substring(from, to);
        if (piece.isEmpty()) return null;
        int before = now.lastIndexOf(piece, from), after = now.indexOf(piece, from);
        int at = before < 0 ? after : after < 0 ? before : (from - before <= after - from ? before : after);
        return at < 0 ? null : new int[] {at, at + piece.length()};
    }

    /**
     * Cambia en el campo el texto que se había mandado por el elegido. false si el botón no está activo (ahí la
     * ventanita lo deja copiado). Si devuelve true, el servicio se encarga: prueba ya mismo y, si la otra app
     * todavía no deja (WhatsApp no acepta cambios mientras la ventanita está encima), insiste apenas vuelve a
     * estar al frente; si nada anda, lo deja copiado y avisa.
     */
    public static boolean replace(String fresh) {
        VocablyAssistService service = instance;
        if (service == null || service.targetText == null || fresh == null) return false;
        service.main.removeCallbacks(service.retry);
        service.pending = fresh;
        service.attempt = 0;
        service.tryReplace();
        return true;
    }

    /** Un intento de reemplazo; si no sale, se agenda el siguiente. */
    private void tryReplace() {
        String fresh = pending;
        if (fresh == null) return;
        boolean done = false;
        try {
            // El primer intento corre con la ventanita todavía encima: pegar solo se puede cuando ya se fue.
            done = replaceIn(fresh, attempt > 0);
        } catch (RuntimeException e) {
            // La otra app no contestó: se reintenta.
        }
        if (done) {
            forget();
            return;
        }
        if (attempt < RETRY_MS.length) {
            main.postDelayed(retry, RETRY_MS[attempt++]);
            return;
        }
        forget();
        try {
            ClipboardManager clipboard = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            clipboard.setPrimaryClip(ClipData.newPlainText("Vocably", fresh));
            Toast.makeText(this, AppLanguage.wrap(this).getText(R.string.pt_replace_failed), Toast.LENGTH_LONG).show();
        } catch (RuntimeException e) {
            // Sin portapapeles: no queda nada más por hacer.
        }
    }

    private void forget() {
        pending = null;
        target = null;
        targetText = null;
    }

    /** Busca el campo y cambia el tramo: primero poniendo el texto entero y, si la app no lo acepta, pegando. */
    private boolean replaceIn(String fresh, boolean canPaste) {
        for (AccessibilityNodeInfo node : candidates()) {
            CharSequence text = node.getText();
            String now = text == null ? "" : text.toString();
            int[] range = rangeIn(now, targetText, targetStart, targetEnd);
            if (range == null) continue;
            String whole = compose(now, range[0], range[1], fresh);
            if (whole.equals(now)) return true;

            Bundle set = new Bundle();
            set.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, whole);
            if (changed(node, now, node.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, set))) {
                // El cursor queda al final de lo reemplazado.
                select(node, range[0] + fresh.length(), range[0] + fresh.length());
                return true;
            }
            if (!canPaste) continue;

            if (!node.isFocused()) node.performAction(AccessibilityNodeInfo.ACTION_FOCUS);
            if (!select(node, range[0], range[1])) continue;
            ClipboardManager clipboard = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            clipboard.setPrimaryClip(ClipData.newPlainText("Vocably", fresh));
            if (changed(node, now, node.performAction(AccessibilityNodeInfo.ACTION_PASTE))) return true;
        }
        return false;
    }

    /**
     * Si el campo ya no tiene lo que tenía: se mira el campo, porque algunas apps dicen que sí al cambio y no lo
     * hacen. Si no se puede mirar, vale lo que contestó la app.
     */
    private static boolean changed(AccessibilityNodeInfo node, String before, boolean answered) {
        if (!node.refresh()) return answered;
        CharSequence text = node.getText();
        return !(text == null ? "" : text.toString()).equals(before);
    }

    private static boolean select(AccessibilityNodeInfo node, int start, int end) {
        Bundle selection = new Bundle();
        selection.putInt(AccessibilityNodeInfo.ACTION_ARGUMENT_SELECTION_START_INT, start);
        selection.putInt(AccessibilityNodeInfo.ACTION_ARGUMENT_SELECTION_END_INT, end);
        return node.performAction(AccessibilityNodeInfo.ACTION_SET_SELECTION, selection);
    }

    /**
     * Dónde puede estar el campo: el que se guardó al tocar el botón (si sigue vivo), el que tiene el cursor
     * ahora y, por si la app lo rearmó, cualquier campo editable de esa misma app en pantalla.
     */
    private List<AccessibilityNodeInfo> candidates() {
        List<AccessibilityNodeInfo> found = new ArrayList<>();
        try {
            if (target != null && target.refresh() && ours(target)) found.add(target);
        } catch (RuntimeException e) {
            // El campo guardado ya no existe.
        }
        try {
            AccessibilityNodeInfo focused = findFocus(AccessibilityNodeInfo.FOCUS_INPUT);
            if (ours(focused) && !found.contains(focused)) found.add(focused);
        } catch (RuntimeException e) {
            // Sin campo con cursor.
        }
        try {
            int[] budget = {SEARCH_NODES};
            for (AccessibilityWindowInfo window : getWindows()) collect(window.getRoot(), found, budget);
        } catch (RuntimeException e) {
            // No se pudo mirar la pantalla.
        }
        return found;
    }

    private boolean ours(AccessibilityNodeInfo node) {
        return node != null && node.isEditable() && !node.isPassword()
                && targetPackage != null && targetPackage.contentEquals(String.valueOf(node.getPackageName()));
    }

    private void collect(AccessibilityNodeInfo node, List<AccessibilityNodeInfo> found, int[] budget) {
        if (node == null || budget[0]-- <= 0) return;
        if (targetPackage == null || !targetPackage.contentEquals(String.valueOf(node.getPackageName()))) return;
        if (ours(node) && !found.contains(node)) found.add(node);
        for (int i = 0; i < node.getChildCount(); i++) collect(node.getChild(i), found, budget);
    }

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        instance = this;
        windows = (WindowManager) getSystemService(WINDOW_SERVICE);
        int size = dp(44);
        button = new TextView(this);
        button.setText("V");
        button.setTextColor(0xFF14170F);
        button.setTextSize(TypedValue.COMPLEX_UNIT_DIP, 19);
        button.setTypeface(button.getTypeface(), android.graphics.Typeface.BOLD);
        button.setGravity(Gravity.CENTER);
        button.setBackgroundResource(R.drawable.assist_button);
        button.setOnTouchListener(this::touch);
        SharedPreferences saved = getSharedPreferences(PREFS, MODE_PRIVATE);
        gapRight = saved.getInt(KEY_GAP_RIGHT, dp(10));
        aboveField = saved.getInt(KEY_ABOVE_FIELD, dp(44 + 8));
        place = new WindowManager.LayoutParams(size, size, WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                // No toma el foco: el teclado y el cursor de la otra app quedan como estaban.
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                        | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                PixelFormat.TRANSLUCENT);
        place.gravity = Gravity.TOP | Gravity.LEFT;
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        // Muchos avisos seguidos (cada letra, cada movimiento): se mira una sola vez cuando se calma.
        main.removeCallbacks(refresh);
        main.postDelayed(refresh, SETTLE_MS);
    }

    @Override
    public void onInterrupt() {}

    @Override
    public boolean onUnbind(Intent intent) {
        main.removeCallbacks(refresh);
        main.removeCallbacks(holdToHide);
        main.removeCallbacks(retry);
        hide();
        forget();
        if (instance == this) instance = null;
        return super.onUnbind(intent);
    }

    /**
     * Un toque abre la ventanita; arrastrar mueve el botón (y se acuerda de dónde quedó); dejarlo apretado sin
     * moverlo lo esconde en esa app.
     */
    private boolean touch(View view, MotionEvent event) {
        int slop = ViewConfiguration.get(this).getScaledTouchSlop();
        switch (event.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                downX = event.getRawX();
                downY = event.getRawY();
                startX = place.x;
                startY = place.y;
                dragging = false;
                held = false;
                main.postDelayed(holdToHide, ViewConfiguration.getLongPressTimeout());
                return true;
            case MotionEvent.ACTION_MOVE:
                if (held) return true;
                float dx = event.getRawX() - downX, dy = event.getRawY() - downY;
                if (!dragging && Math.hypot(dx, dy) < slop) return true;
                dragging = true;
                main.removeCallbacks(holdToHide);
                int[] spot = clamp(startX + Math.round(dx), startY + Math.round(dy), dp(44),
                        getResources().getDisplayMetrics().widthPixels, getResources().getDisplayMetrics().heightPixels, dp(32));
                place.x = spot[0];
                place.y = spot[1];
                try {
                    if (shown) windows.updateViewLayout(button, place);
                } catch (RuntimeException e) {
                    // La ventana ya no está.
                }
                return true;
            case MotionEvent.ACTION_UP:
                main.removeCallbacks(holdToHide);
                if (held) return true;
                if (dragging) {
                    dragging = false;
                    // Se guarda respecto del campo y del borde derecho: así queda igual cuando sube el teclado.
                    gapRight = getResources().getDisplayMetrics().widthPixels - dp(44) - place.x;
                    aboveField = fieldTop - place.y;
                    getSharedPreferences(PREFS, MODE_PRIVATE).edit().putInt(KEY_GAP_RIGHT, gapRight).putInt(KEY_ABOVE_FIELD, aboveField).apply();
                } else {
                    view.performClick();
                    open();
                }
                return true;
            case MotionEvent.ACTION_CANCEL:
                main.removeCallbacks(holdToHide);
                dragging = false;
                return true;
            default:
                return false;
        }
    }

    /** Dejar el dedo quieto sobre el botón lo esconde en esa app. */
    private void hideHere() {
        held = true;
        AccessibilityNodeInfo node = focusedField();
        hiddenIn = node != null && node.getPackageName() != null ? node.getPackageName().toString() : "";
        hide();
    }

    /** Mantiene el botón entero dentro de la pantalla y debajo de la barra de estado. */
    static int[] clamp(int x, int y, int size, int screenWidth, int screenHeight, int top) {
        return new int[] {Math.max(0, Math.min(x, screenWidth - size)), Math.max(top, Math.min(y, screenHeight - size))};
    }

    /** El campo de texto con el cursor, si es uno donde tiene sentido ofrecer el botón. */
    private AccessibilityNodeInfo focusedField() {
        try {
            AccessibilityNodeInfo node = findFocus(AccessibilityNodeInfo.FOCUS_INPUT);
            if (node == null || !node.isEditable() || node.isPassword() || !node.isMultiLine()) return null;
            // Ni en Vocably mismo, ni sobre el texto de ayuda de un campo vacío.
            if (getPackageName().contentEquals(String.valueOf(node.getPackageName()))) return null;
            if (Build.VERSION.SDK_INT >= 26 && node.isShowingHintText()) return null;
            return worthShowing(node.getText()) ? node : null;
        } catch (RuntimeException e) {
            return null;
        }
    }

    private void refresh() {
        // Mientras se arrastra, el botón va donde va el dedo.
        if (dragging) return;
        AccessibilityNodeInfo node = focusedField();
        if (node == null) {
            hiddenIn = null;
            hide();
            return;
        }
        if (hiddenIn != null && hiddenIn.contentEquals(String.valueOf(node.getPackageName()))) {
            hide();
            return;
        }
        hiddenIn = null;
        Rect field = new Rect();
        node.getBoundsInScreen(field);
        int size = dp(44);
        // Por defecto, como en el boceto: a la derecha, justo arriba del campo. Si lo moviste, donde lo dejaste.
        fieldTop = field.top;
        int[] spot = clamp(getResources().getDisplayMetrics().widthPixels - size - gapRight, field.top - aboveField, size,
                getResources().getDisplayMetrics().widthPixels, getResources().getDisplayMetrics().heightPixels, dp(32));
        place.x = spot[0];
        place.y = spot[1];
        try {
            if (shown) windows.updateViewLayout(button, place);
            else {
                // Se pone cada vez que aparece: el idioma base puede haber cambiado en la app.
                button.setContentDescription(AppLanguage.wrap(this).getText(R.string.assist_button));
                windows.addView(button, place);
            }
            shown = true;
        } catch (RuntimeException e) {
            shown = false;
        }
    }

    private void hide() {
        if (!shown) return;
        shown = false;
        try {
            windows.removeView(button);
        } catch (RuntimeException e) {
            // Ya no estaba.
        }
    }

    /** Toque en el botón: manda lo escrito (o lo seleccionado, si hay) a la ventanita. */
    private void open() {
        AccessibilityNodeInfo node = focusedField();
        hide();
        if (node == null) return;
        String full = node.getText().toString();
        int start = Math.min(node.getTextSelectionStart(), node.getTextSelectionEnd());
        int end = Math.max(node.getTextSelectionStart(), node.getTextSelectionEnd());
        boolean selected = start >= 0 && end > start && end <= full.length() && worthShowing(full.substring(start, end));
        main.removeCallbacks(retry);
        pending = null;
        target = node;
        targetPackage = String.valueOf(node.getPackageName());
        targetText = full;
        targetStart = selected ? start : 0;
        targetEnd = selected ? end : full.length();
        Intent open = new Intent(this, ProcessTextActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        open.putExtra(ProcessTextActivity.EXTRA_ASSIST_TEXT, full.substring(targetStart, targetEnd));
        try {
            startActivity(open);
        } catch (RuntimeException e) {
            forget();
        }
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
