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
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.widget.Toast;

import com.nacho.vocably.widget.TextWidgetProvider;
import com.nacho.vocably.widget.TextWidgetStore;
import com.nacho.vocably.widget.WordDiff;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * «Traducir con Vocably» y «Corregir con Vocably» en el menú que aparece al seleccionar texto en cualquier app
 * (y en «Compartir»). Trabaja encima de la app donde estás, sin abrir Vocably:
 *
 *  - Corregir un texto que se puede editar: lo reemplaza por la versión corregida. Solo se ve un cartelito.
 *  - Corregir un texto que no se puede editar, o traducir: muestra el resultado en una ventanita con «Copiar»
 *    (y «Reemplazar» al traducir un texto que se puede editar).
 *
 * Usa la misma página mini que el widget (…/#mini=…&texto=…&fondo=1&detectar=1), en un WebView que no se ve, así el
 * resultado sale igual que en la app. «Abrir en Vocably» lleva el texto a la app, como antes.
 */
public class ProcessTextActivity extends Activity {

    static final String EXTRA_KIND = "com.nacho.vocably.INCOMING_KIND";
    static final String EXTRA_TEXT = "com.nacho.vocably.INCOMING_TEXT";

    /** La página mini corta el texto en este largo: uno más largo no se puede reemplazar sin perder el final. */
    static final int MAX_CHARS = 2000;
    private static final long MAX_MS = 30000;
    private static final String HOST = Uri.parse(MainActivity.FALLBACK_URL).getHost();

    private final Handler main = new Handler(Looper.getMainLooper());
    private WebView web;
    private String kind;
    private String text;
    private boolean editable;
    private boolean done;
    private String result;

    /** Qué se hace con lo que devolvió la página mini. */
    static final class Outcome {
        static final int REPLACE = 0, SHOW = 1, NOTHING_TO_FIX = 2, FAILED = 3;
        final int action;
        /** Texto para reemplazar o copiar. */
        final String text;
        final int changes;
        final String lang;

        Outcome(int action, String text, int changes, String lang) {
            this.action = action;
            this.text = text;
            this.changes = changes;
            this.lang = lang;
        }
    }

    /**
     * Lee el resultado (MiniResult, en src/features/mini/miniLink.ts) y decide. Solo se reemplaza sin preguntar
     * al corregir un texto editable; el resultado conserva los espacios que tenía la selección a los costados.
     */
    static Outcome decide(String json, String kind, String selected, boolean editable, String tone) {
        try {
            JSONObject found = new JSONObject(json);
            if (!kind.equals(found.getString("kind"))) return new Outcome(Outcome.FAILED, "", 0, "");
            String lang = found.optString("lang", "");
            if ("corregir".equals(kind)) {
                String corrected = found.getString("corrected").trim();
                // Tiene que ser la corrección de este texto y no de otro.
                if (corrected.isEmpty() || !found.getString("original").trim().equals(selected.trim())) {
                    return new Outcome(Outcome.FAILED, "", 0, lang);
                }
                int changes = Math.max(0, found.optInt("changes", 0));
                if (corrected.equals(selected.trim())) return new Outcome(editable ? Outcome.NOTHING_TO_FIX : Outcome.SHOW, corrected, 0, lang);
                return editable
                        ? new Outcome(Outcome.REPLACE, keepEdges(selected, corrected), changes, lang)
                        : new Outcome(Outcome.SHOW, corrected, changes, lang);
            }
            if (!found.getString("source").trim().equals(selected.trim())) return new Outcome(Outcome.FAILED, "", 0, lang);
            JSONObject registers = found.getJSONObject("registers");
            String translated = registers.optString(tone, "").trim();
            if (translated.isEmpty()) translated = registers.optString("chat", "").trim();
            if (translated.isEmpty()) return new Outcome(Outcome.FAILED, "", 0, lang);
            return new Outcome(Outcome.SHOW, translated, 0, lang);
        } catch (JSONException e) {
            return new Outcome(Outcome.FAILED, "", 0, "");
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
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Intent intent = getIntent();
        CharSequence incoming = intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT);
        boolean fromMenu = incoming != null;
        if (incoming == null) incoming = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
        if (incoming == null || incoming.toString().trim().isEmpty()) {
            finish();
            return;
        }
        text = incoming.toString();
        String component = intent.getComponent() != null ? intent.getComponent().getClassName() : "";
        kind = component.endsWith("CorrectText") ? "corregir" : "traducir";
        // Desde «Compartir» no hay a quién devolverle el texto.
        editable = fromMenu && !intent.getBooleanExtra(Intent.EXTRA_PROCESS_TEXT_READONLY, false);

        if (text.trim().length() > MAX_CHARS) {
            // Demasiado largo para la ventanita: va a la app, que lo maneja entero.
            openInVocably();
            return;
        }

        setContentView(R.layout.activity_process_text);
        findViewById(R.id.pt_scrim).setOnClickListener(view -> finish());
        ((TextView) findViewById(R.id.pt_working)).setText("corregir".equals(kind) ? R.string.pt_correcting : R.string.pt_translating);
        findViewById(R.id.pt_open).setOnClickListener(view -> openInVocably());
        findViewById(R.id.pt_copy).setOnClickListener(view -> copy());
        findViewById(R.id.pt_replace).setOnClickListener(view -> replaceWith(keepEdges(text, result)));
        ((TextView) findViewById(R.id.pt_text)).setMovementMethod(new ScrollingMovementMethod());

        start();
        main.postDelayed(() -> fail(), MAX_MS);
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
            web.loadUrl(DictationActivity.miniUrl(kind, lang, correct ? "" : TextWidgetStore.tone(this), text) + "&fondo=1&detectar=1");
        } catch (RuntimeException e) {
            // Sin WebView disponible (se está actualizando, por ejemplo).
            fail();
        }
    }

    private void finished(String json) {
        if (done || isFinishing()) return;
        // El widget también muestra la última traducción o corrección.
        if (TextWidgetStore.save(getApplicationContext(), json)) TextWidgetProvider.refreshAll(getApplicationContext());
        Outcome outcome = decide(json, kind, text, editable, TextWidgetStore.tone(this));
        if (outcome.action == Outcome.FAILED) {
            fail();
            return;
        }
        done = true;
        main.removeCallbacksAndMessages(null);
        if (outcome.action == Outcome.REPLACE) {
            Toast.makeText(this, getResources().getQuantityString(R.plurals.pt_replaced, outcome.changes, outcome.changes), Toast.LENGTH_SHORT).show();
            replaceWith(outcome.text);
        } else if (outcome.action == Outcome.NOTHING_TO_FIX) {
            Toast.makeText(this, R.string.pt_no_errors, Toast.LENGTH_SHORT).show();
            finish();
        } else {
            show(outcome);
        }
    }

    private void show(Outcome outcome) {
        result = outcome.text;
        boolean correct = "corregir".equals(kind);
        String lang = outcome.lang.isEmpty() ? "" : " · " + outcome.lang.toUpperCase();
        String title;
        if (!correct) title = getString(R.string.pt_translation) + lang;
        else if (outcome.changes == 0 && result.equals(text.trim())) title = getString(R.string.pt_no_errors);
        else title = getString(R.string.pt_correction) + lang;
        ((TextView) findViewById(R.id.pt_title)).setText(title);
        ((TextView) findViewById(R.id.pt_text)).setText(correct ? WordDiff.render(text.trim(), result) : result);
        // Al traducir un texto editable se pregunta antes de pisarlo: capaz solo querías entenderlo.
        boolean canReplace = !correct && editable;
        findViewById(R.id.pt_replace).setVisibility(canReplace ? View.VISIBLE : View.GONE);
        findViewById(R.id.pt_copy).setBackgroundResource(canReplace ? R.drawable.widget_text_outline : R.drawable.widget_text_chip_on);
        ((TextView) findViewById(R.id.pt_copy)).setTextColor(canReplace ? 0xFFDDEFC0 : 0xFF14170F);
        reveal();
    }

    private void fail() {
        if (done || isFinishing()) return;
        done = true;
        main.removeCallbacksAndMessages(null);
        ((TextView) findViewById(R.id.pt_title)).setText(R.string.pt_failed_title);
        ((TextView) findViewById(R.id.pt_text)).setText(R.string.pt_failed);
        findViewById(R.id.pt_copy).setVisibility(View.GONE);
        findViewById(R.id.pt_replace).setVisibility(View.GONE);
        reveal();
    }

    private void reveal() {
        findViewById(R.id.pt_pill).setVisibility(View.GONE);
        findViewById(R.id.pt_card).setVisibility(View.VISIBLE);
        findViewById(R.id.pt_scrim).setBackgroundColor(0x9E050608);
    }

    private void replaceWith(String fresh) {
        setResult(RESULT_OK, new Intent().putExtra(Intent.EXTRA_PROCESS_TEXT, fresh));
        finish();
    }

    private void copy() {
        if (result == null) return;
        ClipboardManager clipboard = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
        if (clipboard != null) clipboard.setPrimaryClip(ClipData.newPlainText("Vocably", result));
        Toast.makeText(this, R.string.pt_copied, Toast.LENGTH_SHORT).show();
        finish();
    }

    /** Lleva el texto a la app, al traductor o al corrector. */
    private void openInVocably() {
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        open.putExtra(EXTRA_KIND, kind);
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

    /** Lo que la página mini le puede pedir. Cuando trabaja sin pantalla pide cerrarse apenas termina: acá no hace falta. */
    private final class Bridge {
        @JavascriptInterface
        public void save(String json) {
            if (json == null || json.length() > 20000) return;
            main.post(() -> finished(json));
        }

        @JavascriptInterface
        public void close() {}

        @JavascriptInterface
        public void fail(String message) {
            main.post(ProcessTextActivity.this::fail);
        }
    }
}
