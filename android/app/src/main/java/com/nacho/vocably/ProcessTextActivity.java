package com.nacho.vocably;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.method.ScrollingMovementMethod;
import android.graphics.Typeface;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.widget.Toast;

import com.nacho.vocably.assist.VocablyAssistService;
import com.nacho.vocably.widget.TextWidgetProvider;
import com.nacho.vocably.widget.TextWidgetStore;
import com.nacho.vocably.widget.WordDiff;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * «Traducir con Vocably» y «Corregir con Vocably» en el menú que aparece al seleccionar texto en cualquier app
 * (y en «Compartir»). Trabaja encima de la app donde estás, sin abrir Vocably: primero un cartelito y después
 * una ventanita con el resultado para elegir qué usar.
 *
 *  - Corregir: muestra la corrección marcada y, apenas llegan, el mismo texto en los cuatro tonos.
 *  - Traducir: muestra la traducción en los cuatro tonos.
 *  - «Reemplazar» (si el texto se puede editar) le devuelve a la otra app la versión elegida; «Copiar» la copia.
 *
 * Usa la misma página mini que el widget (…/#mini=…&texto=…&fondo=1&detectar=1), en un WebView que no se ve,
 * así el resultado sale igual que en la app. «Abrir en Vocably» lleva el texto a la app.
 */
public class ProcessTextActivity extends Activity {

    static final String EXTRA_KIND = "com.nacho.vocably.INCOMING_KIND";
    static final String EXTRA_TEXT = "com.nacho.vocably.INCOMING_TEXT";
    /** Texto que manda el botón flotante (VocablyAssistService): se decide solo si toca corregir o traducir. */
    public static final String EXTRA_ASSIST_TEXT = "com.nacho.vocably.ASSIST_TEXT";

    /** La página mini corta el texto en este largo: uno más largo no se puede reemplazar sin perder el final. */
    static final int MAX_CHARS = 2000;
    private static final long MAX_MS = 30000;
    private static final String HOST = Uri.parse(MainActivity.FALLBACK_URL).getHost();
    private static final int[] TONE_CHIPS = {R.id.pt_chip_slang, R.id.pt_chip_chat, R.id.pt_chip_neutral, R.id.pt_chip_formal};

    private final Handler main = new Handler(Looper.getMainLooper());
    private WebView web;
    private String kind;
    private String text;
    private boolean editable;
    /** Lo abrió el botón flotante: el texto se reemplaza a través del servicio. */
    private boolean fromAssist;
    private boolean done;
    /** Texto corregido (solo al corregir). */
    private String corrected;
    /** El texto en los cuatro tonos, en el orden de TextWidgetStore.TONES; null si todavía no llegaron. */
    private String[] tones;
    /** -1: la corrección; 0 a 3: un tono. */
    private int picked = -1;
    /** Idioma del resultado que se ve (código corto: it, en…). */
    private String shownLang;
    /** Resultados ya recibidos en esta ventanita, por tarea e idioma («traducir:en»), para no volver a pedirlos. */
    private final java.util.Map<String, String> results = new java.util.HashMap<>();
    private final java.util.Map<String, String> toneResults = new java.util.HashMap<>();
    private int loads;
    private final Runnable failTimeout = this::fail;
    private final Runnable tonesTimeout = this::noTones;

    /** Lo que devolvió la página mini, ya revisado. */
    static final class Outcome {
        final boolean ok;
        /** Al corregir, el texto corregido. */
        final String text;
        final int changes;
        final String lang;
        /** Al traducir, los cuatro tonos. */
        final String[] tones;

        Outcome(boolean ok, String text, int changes, String lang, String[] tones) {
            this.ok = ok;
            this.text = text;
            this.changes = changes;
            this.lang = lang;
            this.tones = tones;
        }

        static Outcome failed() {
            return new Outcome(false, "", 0, "", null);
        }
    }

    /** Lee el resultado (MiniResult, en src/features/mini/miniLink.ts). Tiene que ser el de este texto y no el de otro. */
    static Outcome read(String json, String kind, String selected) {
        try {
            JSONObject found = new JSONObject(json);
            if (!kind.equals(found.getString("kind"))) return Outcome.failed();
            String lang = found.optString("lang", "");
            if ("corregir".equals(kind)) {
                String fixed = found.getString("corrected").trim();
                if (fixed.isEmpty() || !found.getString("original").trim().equals(selected.trim())) return Outcome.failed();
                return new Outcome(true, fixed, Math.max(0, found.optInt("changes", 0)), lang, null);
            }
            if (!found.getString("source").trim().equals(selected.trim())) return Outcome.failed();
            String[] all = readTones(found.getJSONObject("registers"));
            return all == null ? Outcome.failed() : new Outcome(true, "", 0, lang, all);
        } catch (JSONException e) {
            return Outcome.failed();
        }
    }

    /** Link de la página mini para el botón flotante: la web mira el idioma y decide (readAutoLink, en miniLink.ts). */
    static String autoUrl(String target, String tone, String text) {
        StringBuilder link = new StringBuilder(MainActivity.FALLBACK_URL).append("#mini=auto");
        if (target != null && !target.isEmpty()) link.append("&a=").append(Uri.encode(target));
        if (tone != null && !tone.isEmpty()) link.append("&tono=").append(Uri.encode(tone));
        return link.append("&texto=").append(Uri.encode(text.trim())).append("&fondo=1").toString();
    }

    /** Qué terminó haciendo la página con un pedido automático: "traducir", "corregir" o null. */
    static String kindOf(String json) {
        try {
            String found = new JSONObject(json).optString("kind", "");
            return "traducir".equals(found) || "corregir".equals(found) ? found : null;
        } catch (JSONException e) {
            return null;
        }
    }

    /** Los cuatro tonos en el orden de los chips; el que falte toma el de «chat». null si no hay con qué. */
    static String[] readTones(JSONObject registers) {
        String fallback = registers.optString("chat", "").trim();
        String[] all = new String[TextWidgetStore.TONES.length];
        for (int i = 0; i < all.length; i++) {
            String found = registers.optString(TextWidgetStore.TONES[i], "").trim();
            if (found.isEmpty()) found = fallback;
            if (found.isEmpty()) return null;
            all[i] = found;
        }
        return all;
    }

    /** Variantes de tono del texto corregido (lo que manda sendTones, en miniLink.ts). null si son de otro texto. */
    static String[] readToneVariants(String json, String correctedText) {
        try {
            JSONObject found = new JSONObject(json);
            if (!found.getString("source").trim().equals(correctedText.trim())) return null;
            return readTones(found.getJSONObject("registers"));
        } catch (JSONException e) {
            return null;
        }
    }

    /** Le devuelve al texto nuevo los espacios y saltos de línea que la selección tenía al principio y al final. */
    static String keepEdges(String selected, String fresh) {
        int start = 0, end = selected.length();
        while (start < end && Character.isWhitespace(selected.charAt(start))) start++;
        while (end > start && Character.isWhitespace(selected.charAt(end - 1))) end--;
        return selected.substring(0, start) + fresh + selected.substring(end);
    }

    @Override
    protected void attachBaseContext(android.content.Context base) {
        super.attachBaseContext(base);
        // Los textos de la ventanita van en el idioma base de la app, no en el del celu.
        applyOverrideConfiguration(AppLanguage.override(base));
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Intent intent = getIntent();
        CharSequence incoming = intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT);
        boolean fromMenu = incoming != null;
        if (incoming == null) {
            incoming = intent.getStringExtra(EXTRA_ASSIST_TEXT);
            fromAssist = incoming != null;
        }
        if (incoming == null) incoming = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
        if (incoming == null || incoming.toString().trim().isEmpty()) {
            finish();
            return;
        }
        text = incoming.toString();
        String component = intent.getComponent() != null ? intent.getComponent().getClassName() : "";
        kind = fromAssist ? "auto" : component.endsWith("CorrectText") ? "corregir" : "traducir";
        // Desde «Compartir» no hay a quién devolverle el texto.
        editable = fromAssist || (fromMenu && !intent.getBooleanExtra(Intent.EXTRA_PROCESS_TEXT_READONLY, false));

        if (text.trim().length() > MAX_CHARS) {
            // Demasiado largo para la ventanita: va a la app, que lo maneja entero.
            openInVocably();
            return;
        }

        setContentView(R.layout.activity_process_text);
        findViewById(R.id.pt_scrim).setOnClickListener(view -> finish());
        ((TextView) findViewById(R.id.pt_working)).setText(fromAssist ? R.string.pt_working : "corregir".equals(kind) ? R.string.pt_correcting : R.string.pt_translating);
        findViewById(R.id.pt_open).setOnClickListener(view -> openInVocably());
        findViewById(R.id.pt_copy).setOnClickListener(view -> copy());
        findViewById(R.id.pt_replace).setOnClickListener(view -> replace());
        findViewById(R.id.pt_chip_main).setOnClickListener(view -> pick(-1));
        findViewById(R.id.pt_tab_correct).setOnClickListener(view -> changeKind("corregir"));
        findViewById(R.id.pt_tab_translate).setOnClickListener(view -> changeKind("traducir"));
        findViewById(R.id.pt_lang).setOnClickListener(view -> toggleLanguages());
        for (int i = 0; i < TONE_CHIPS.length; i++) {
            final int tone = i;
            findViewById(TONE_CHIPS[i]).setOnClickListener(view -> pick(tone));
        }
        ((TextView) findViewById(R.id.pt_text)).setMovementMethod(new ScrollingMovementMethod());

        start();
        main.postDelayed(failTimeout, MAX_MS);
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void start() {
        try {
            web = findViewById(R.id.pt_web);
            WebSettings settings = web.getSettings();
            settings.setJavaScriptEnabled(true);
            // Mismo almacenamiento que la app: idioma base, idioma que estudiás y memoria del traductor.
            settings.setDomStorageEnabled(true);
            web.addJavascriptInterface(new Bridge(), "VocablyMini");
            web.setWebViewClient(new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    Uri uri = request.getUrl();
                    return !("https".equals(uri.getScheme()) && HOST.equals(uri.getHost()));
                }

                @Override
                public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                    if (request.isForMainFrame()) fail();
                }
            });
            boolean correct = "corregir".equals(kind);
            String lang = correct ? TextWidgetStore.reviewLanguage(this) : TextWidgetStore.targetLanguage(this);
            web.loadUrl(fromAssist
                    ? autoUrl(TextWidgetStore.targetLanguage(this), TextWidgetStore.tone(this), text)
                    : DictationActivity.miniUrl(kind, lang, correct ? "" : TextWidgetStore.tone(this), text) + "&fondo=1&detectar=1" + (correct ? "&tonos=1" : ""));
        } catch (RuntimeException e) {
            // Sin WebView disponible (se está actualizando, por ejemplo).
            fail();
        }
    }

    private void finished(String json) {
        if (done || isFinishing()) return;
        // El widget también muestra la última traducción o corrección.
        if (TextWidgetStore.save(getApplicationContext(), json)) TextWidgetProvider.refreshAll(getApplicationContext());
        // El botón flotante deja que la página decida: acá se entera de si corrigió o tradujo.
        String actual = "auto".equals(kind) ? kindOf(json) : kind;
        Outcome outcome = actual == null ? Outcome.failed() : read(json, actual, text);
        if (!outcome.ok) {
            fail();
            return;
        }
        kind = actual;
        done = true;
        main.removeCallbacks(failTimeout);
        main.removeCallbacks(tonesTimeout);
        boolean correct = "corregir".equals(kind);
        shownLang = outcome.lang;
        if (!shownLang.isEmpty()) results.put(kind + ":" + shownLang, json);
        header();
        // Debajo de las pestañas: qué encontró el corrector.
        TextView note = findViewById(R.id.pt_title);
        note.setVisibility(correct ? View.VISIBLE : View.GONE);
        if (correct) {
            note.setText(outcome.text.equals(text.trim()) ? getString(R.string.pt_no_errors)
                    : outcome.changes > 0 ? getResources().getQuantityString(R.plurals.pt_changes, outcome.changes, outcome.changes)
                    : getString(R.string.pt_correction));
        }
        findViewById(R.id.pt_chips).setVisibility(View.VISIBLE);
        findViewById(R.id.pt_actions).setVisibility(View.VISIBLE);
        findViewById(R.id.pt_chip_main).setVisibility(correct ? View.VISIBLE : View.GONE);
        findViewById(R.id.pt_tones_loading).setVisibility(View.GONE);
        findViewById(R.id.pt_replace).setVisibility(editable ? View.VISIBLE : View.GONE);
        // Un solo botón verde: «Reemplazar» si se puede, si no «Copiar».
        TextView copy = findViewById(R.id.pt_copy);
        copy.setBackgroundResource(editable ? R.drawable.widget_text_outline : R.drawable.widget_text_chip_on);
        copy.setTextColor(editable ? 0xFFDDEFC0 : 0xFF14170F);
        if (correct) {
            corrected = outcome.text;
            // Los tonos llegan después de la corrección; si no llegan, queda la corrección sola.
            findViewById(R.id.pt_tones_loading).setVisibility(View.VISIBLE);
            main.postDelayed(tonesTimeout, MAX_MS);
            pick(-1);
        } else {
            tones = outcome.tones;
            pick(java.util.Arrays.asList(TextWidgetStore.TONES).indexOf(TextWidgetStore.tone(this)));
        }
        reveal();
    }

    /** Llegaron las variantes de tono del texto corregido. */
    private void gotTones(String json) {
        if (!done || corrected == null || tones != null || isFinishing()) return;
        String[] found = readToneVariants(json, corrected);
        if (found == null) return;
        tones = found;
        if (shownLang != null && !shownLang.isEmpty()) toneResults.put(kind + ":" + shownLang, json);
        main.removeCallbacks(failTimeout);
        main.removeCallbacks(tonesTimeout);
        findViewById(R.id.pt_tones_loading).setVisibility(View.GONE);
        pick(picked);
    }

    /** La página terminó (o tardó demasiado) sin variantes de tono: se sacan esos chips. */
    private void noTones() {
        if (!done || corrected == null || tones != null || isFinishing()) return;
        main.removeCallbacks(failTimeout);
        main.removeCallbacks(tonesTimeout);
        findViewById(R.id.pt_chips).setVisibility(View.GONE);
    }

    /** Elige qué versión se ve y se usa: la corrección (-1) o un tono. */
    private void pick(int choice) {
        picked = tones == null || choice < 0 || choice >= tones.length ? (corrected != null ? -1 : 0) : choice;
        TextView body = findViewById(R.id.pt_text);
        body.setText(picked < 0 ? WordDiff.render(text.trim(), corrected) : tones[picked]);
        body.scrollTo(0, 0);
        paint(findViewById(R.id.pt_chip_main), picked < 0, true);
        for (int i = 0; i < TONE_CHIPS.length; i++) paint(findViewById(TONE_CHIPS[i]), picked == i, tones != null);
    }

    private static void paint(TextView chip, boolean on, boolean ready) {
        chip.setBackgroundResource(on ? R.drawable.widget_text_chip_on : R.drawable.widget_text_chip);
        chip.setTextColor(on ? 0xFF14170F : 0xFFC9CCD2);
        chip.setEnabled(ready);
        chip.setAlpha(ready ? 1f : 0.4f);
    }

    /** El texto elegido, o null si todavía no hay nada. */
    private String chosen() {
        if (picked >= 0 && tones != null) return tones[picked];
        return corrected;
    }

    private void fail() {
        if (done || isFinishing()) return;
        done = true;
        main.removeCallbacks(failTimeout);
        main.removeCallbacks(tonesTimeout);
        header();
        TextView note = findViewById(R.id.pt_title);
        note.setVisibility(View.VISIBLE);
        note.setText(R.string.pt_failed_title);
        ((TextView) findViewById(R.id.pt_text)).setText(R.string.pt_failed);
        findViewById(R.id.pt_chips).setVisibility(View.GONE);
        findViewById(R.id.pt_actions).setVisibility(View.GONE);
        reveal();
    }

    /** Pestañas Corregir / Traducir y chip de idioma, según lo que se está mostrando. */
    private void header() {
        boolean correct = "corregir".equals(kind), translate = "traducir".equals(kind);
        paintTab(findViewById(R.id.pt_tab_correct), correct);
        paintTab(findViewById(R.id.pt_tab_translate), translate);
        TextView lang = findViewById(R.id.pt_lang);
        lang.setVisibility(shownLang == null || shownLang.isEmpty() ? View.INVISIBLE : View.VISIBLE);
        if (shownLang != null) lang.setText(getString(R.string.pt_lang, shownLang.toUpperCase()));
    }

    private static void paintTab(TextView tab, boolean on) {
        tab.setBackgroundResource(on ? R.drawable.widget_text_tab_on : R.drawable.widget_text_tab_off);
        tab.setTextColor(on ? 0xFFB8F36B : 0xFFA2A7B1);
    }

    /** Toque en el chip de idioma: abre (o cierra) la fila con todos los idiomas para elegir uno directo. */
    private void toggleLanguages() {
        LinearLayout row = findViewById(R.id.pt_langs);
        boolean correct = "corregir".equals(kind);
        if (row.getVisibility() == View.VISIBLE || (!correct && !"traducir".equals(kind))) {
            row.setVisibility(View.GONE);
            return;
        }
        row.removeAllViews();
        for (String lang : correct ? TextWidgetStore.REVIEW_LANGS : TextWidgetStore.LANGS) {
            boolean on = lang.equals(shownLang);
            TextView chip = new TextView(this);
            chip.setText(lang.toUpperCase());
            chip.setGravity(Gravity.CENTER);
            chip.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
            chip.setTypeface(chip.getTypeface(), Typeface.BOLD);
            chip.setBackgroundResource(on ? R.drawable.widget_text_chip_on : R.drawable.widget_text_chip);
            chip.setTextColor(on ? 0xFF14170F : 0xFFC9CCD2);
            chip.setOnClickListener(view -> changeLanguage(lang));
            LinearLayout.LayoutParams size = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.MATCH_PARENT, 1);
            if (row.getChildCount() > 0) size.leftMargin = Math.round(4 * getResources().getDisplayMetrics().density);
            row.addView(chip, size);
        }
        row.setVisibility(View.VISIBLE);
    }

    /** Se eligió un idioma de la fila: lo recuerda y muestra el resultado en ese idioma. */
    private void changeLanguage(String lang) {
        findViewById(R.id.pt_langs).setVisibility(View.GONE);
        boolean correct = "corregir".equals(kind);
        if (lang.equals(shownLang) || (!correct && !"traducir".equals(kind))) return;
        if (correct) TextWidgetStore.setReviewLanguage(this, lang);
        else TextWidgetStore.setTargetLanguage(this, lang);
        rerun(kind, lang);
    }

    /** Toque en una pestaña: hace lo otro (corregir o traducir) con el idioma elegido la última vez. */
    private void changeKind(String wanted) {
        if (wanted.equals(kind) || findViewById(R.id.pt_card).getVisibility() != View.VISIBLE) return;
        findViewById(R.id.pt_langs).setVisibility(View.GONE);
        rerun(wanted, "corregir".equals(wanted) ? TextWidgetStore.reviewLanguage(this) : TextWidgetStore.targetLanguage(this));
    }

    /** Vuelve a pedir el resultado, ya sin adivinar: con lo que se eligió en la ventanita. */
    private void rerun(String wanted, String lang) {
        if (web == null) return;
        kind = wanted;
        shownLang = lang;
        done = false;
        corrected = null;
        tones = null;
        picked = -1;
        main.removeCallbacks(failTimeout);
        main.removeCallbacks(tonesTimeout);
        boolean correct = "corregir".equals(kind);
        header();
        // Lo que ya se pidió en esta ventanita se muestra al instante.
        String known = lang.isEmpty() ? null : results.get(kind + ":" + lang);
        if (known != null) {
            web.loadUrl("about:blank");
            finished(known);
            String knownTones = toneResults.get(kind + ":" + lang);
            if (knownTones != null) gotTones(knownTones);
            else noTones();
            return;
        }
        findViewById(R.id.pt_title).setVisibility(View.GONE);
        ((TextView) findViewById(R.id.pt_text)).setText(correct ? R.string.pt_correcting : R.string.pt_translating);
        findViewById(R.id.pt_chips).setVisibility(View.GONE);
        findViewById(R.id.pt_actions).setVisibility(View.GONE);
        web.loadUrl(fresh(forcedUrl(kind, lang, TextWidgetStore.tone(this), text), ++loads));
        main.postDelayed(failTimeout, MAX_MS);
    }

    /** Link de la página mini cuando el idioma y la tarea los eligió la persona: no se detecta nada. */
    static String forcedUrl(String kind, String lang, String tone, String text) {
        boolean correct = "corregir".equals(kind);
        return DictationActivity.miniUrl(kind, lang, correct ? "" : tone, text) + "&fondo=1" + (correct ? "&tonos=1" : "");
    }

    /**
     * El mismo link con un número antes del #. Si solo cambia lo que va después del #, el WebView no vuelve a
     * cargar la página y el pedido nuevo no arranca nunca (quedaba «pensando» hasta el límite de tiempo).
     */
    static String fresh(String url, int count) {
        int hash = url.indexOf('#');
        return hash < 0 ? url : url.substring(0, hash) + "?n=" + count + url.substring(hash);
    }

    private void reveal() {
        findViewById(R.id.pt_pill).setVisibility(View.GONE);
        findViewById(R.id.pt_card).setVisibility(View.VISIBLE);
        findViewById(R.id.pt_scrim).setBackgroundColor(0x9E050608);
    }

    private void replace() {
        String fresh = chosen();
        if (fresh == null) return;
        String whole = keepEdges(text, fresh);
        if (!fromAssist) {
            setResult(RESULT_OK, new Intent().putExtra(Intent.EXTRA_PROCESS_TEXT, whole));
        } else if (!VocablyAssistService.replace(whole)) {
            // El botón flotante ya no está activo: queda copiado. (Si está, el servicio reemplaza y avisa si no pudo.)
            ClipboardManager clipboard = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            if (clipboard != null) clipboard.setPrimaryClip(ClipData.newPlainText("Vocably", fresh));
            Toast.makeText(this, R.string.pt_replace_failed, Toast.LENGTH_LONG).show();
        }
        finish();
    }

    private void copy() {
        String fresh = chosen();
        if (fresh == null) return;
        ClipboardManager clipboard = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
        if (clipboard != null) clipboard.setPrimaryClip(ClipData.newPlainText("Vocably", fresh));
        Toast.makeText(this, R.string.pt_copied, Toast.LENGTH_SHORT).show();
        finish();
    }

    /** Lleva el texto a la app, al traductor o al corrector. */
    private void openInVocably() {
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        // Sin saber todavía qué era, va al traductor, que detecta el idioma.
        open.putExtra(EXTRA_KIND, "auto".equals(kind) ? "traducir" : kind);
        open.putExtra(EXTRA_TEXT, text);
        startActivity(open);
        finish();
    }

    /** Si se sale (botón de inicio, otra app), se cancela. */
    @Override
    protected void onStop() {
        super.onStop();
        if (!isChangingConfigurations()) finish();
    }

    @Override
    protected void onDestroy() {
        main.removeCallbacksAndMessages(null);
        if (web != null) {
            web.stopLoading();
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    /** Lo que la página mini le puede pedir. */
    private final class Bridge {
        @JavascriptInterface
        public void save(String json) {
            if (json == null || json.length() > 20000) return;
            main.post(() -> finished(json));
        }

        @JavascriptInterface
        public void tones(String json) {
            if (json == null || json.length() > 20000) return;
            main.post(() -> gotTones(json));
        }

        /** La página avisa que terminó: si no mandó tonos, ya no van a llegar. */
        @JavascriptInterface
        public void close() {
            main.post(ProcessTextActivity.this::noTones);
        }

        @JavascriptInterface
        public void fail(String message) {
            main.post(ProcessTextActivity.this::fail);
        }
    }
}
