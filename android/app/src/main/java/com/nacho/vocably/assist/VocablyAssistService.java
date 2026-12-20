package com.nacho.vocably.assist;

import android.accessibilityservice.AccessibilityService;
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
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.widget.TextView;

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

    /** El campo y el tramo de texto que se mandó a la ventanita, para reemplazarlo después. */
    private AccessibilityNodeInfo target;
    private String targetText;
    private int targetStart, targetEnd;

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
     * Cambia en el campo el texto que se había mandado por el elegido. false si el botón no está activo o el
     * campo ya no tiene lo mismo (ahí la ventanita lo deja copiado).
     */
    public static boolean replace(String fresh) {
        VocablyAssistService service = instance;
        if (service == null || service.target == null || fresh == null) return false;
        AccessibilityNodeInfo node = service.target;
        service.target = null;
        try {
            if (!node.refresh()) return false;
            CharSequence now = node.getText();
            if (now == null || !now.toString().equals(service.targetText)) return false;
            Bundle text = new Bundle();
            text.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE,
                    compose(service.targetText, service.targetStart, service.targetEnd, fresh));
            if (!node.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, text)) return false;
            // El cursor queda al final de lo reemplazado.
            int caret = Math.min(service.targetStart, service.targetText.length()) + fresh.length();
            Bundle selection = new Bundle();
            selection.putInt(AccessibilityNodeInfo.ACTION_ARGUMENT_SELECTION_START_INT, caret);
            selection.putInt(AccessibilityNodeInfo.ACTION_ARGUMENT_SELECTION_END_INT, caret);
            node.performAction(AccessibilityNodeInfo.ACTION_SET_SELECTION, selection);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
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
        button.setContentDescription(getString(R.string.assist_button));
        button.setOnClickListener(view -> open());
        button.setOnLongClickListener(view -> {
            AccessibilityNodeInfo node = focusedField();
            hiddenIn = node != null && node.getPackageName() != null ? node.getPackageName().toString() : "";
            hide();
            return true;
        });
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
        hide();
        target = null;
        if (instance == this) instance = null;
        return super.onUnbind(intent);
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
        // Como en el boceto: pegado a la derecha, justo arriba del campo.
        place.x = getResources().getDisplayMetrics().widthPixels - size - dp(10);
        place.y = Math.max(dp(32), field.top - size - dp(8));
        try {
            if (shown) windows.updateViewLayout(button, place);
            else windows.addView(button, place);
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
        target = node;
        targetText = full;
        targetStart = selected ? start : 0;
        targetEnd = selected ? end : full.length();
        Intent open = new Intent(this, ProcessTextActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        open.putExtra(ProcessTextActivity.EXTRA_ASSIST_TEXT, full.substring(targetStart, targetEnd));
        try {
            startActivity(open);
        } catch (RuntimeException e) {
            target = null;
        }
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
