package com.nacho.vocably;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;

import com.nacho.vocably.widget.TextWidgetProvider;
import com.nacho.vocably.widget.TextWidgetStore;

/**
 * Ventanita de dictado del widget «Traductor y corrector»: una tarjeta chica encima de la pantalla de inicio,
 * como el dictado de Google. Carga la página mini de Vocably (…/#mini=traducir o #mini=corregir), que escucha,
 * traduce o corrige con los mismos servicios que la app, le devuelve el resultado al widget y se cierra sola.
 * No abre la app: vive en su propia tarea.
 */
public class DictationActivity extends Activity {

    public static final String EXTRA_KIND = "com.nacho.vocably.dictation.KIND";
    public static final String EXTRA_LANG = "com.nacho.vocably.dictation.LANG";
    public static final String EXTRA_TONE = "com.nacho.vocably.dictation.TONE";
    public static final String EXTRA_TEXT = "com.nacho.vocably.dictation.TEXT";

    private static final int REQUEST_MIC = 7;
    private static final Uri HOME = Uri.parse(MainActivity.FALLBACK_URL);

    private WebView web;
    private TextView message;
    private boolean askingPermission;
    private String url;

    /** Arma el link de la página mini (lo lee src/features/mini/miniLink.ts). */
    public static String miniUrl(String kind, String lang, String tone, String text) {
        StringBuilder link = new StringBuilder(MainActivity.FALLBACK_URL).append("#mini=")
                .append("corregir".equals(kind) ? "corregir" : "traducir");
        if (lang != null && !lang.isEmpty()) link.append("corregir".equals(kind) ? "&de=" : "&a=").append(Uri.encode(lang));
        if (tone != null && !tone.isEmpty()) link.append("&tono=").append(Uri.encode(tone));
        if (text != null && !text.trim().isEmpty()) link.append("&texto=").append(Uri.encode(text.trim()));
        return link.toString();
    }

    @Override
    protected void attachBaseContext(android.content.Context base) {
        super.attachBaseContext(base);
        // Los textos de la ventanita van en el idioma base de la app, no en el del celu.
        applyOverrideConfiguration(AppLanguage.override(base));
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_dictation);
        findViewById(R.id.dictation_scrim).setOnClickListener(view -> finish());
        View card = findViewById(R.id.dictation_card);
        card.setClipToOutline(true);
        message = findViewById(R.id.dictation_message);
        web = findViewById(R.id.dictation_web);
        web.setBackgroundColor(Color.parseColor("#1F2127"));

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        // Mismo almacenamiento que la app: idioma base, idioma que estudiás y memoria del traductor.
        settings.setDomStorageEnabled(true);
        // El medidor de volumen (y el corte por silencio) usa audio sin que haya un toque en la página.
        settings.setMediaPlaybackRequiresUserGesture(false);

        web.addJavascriptInterface(new Bridge(), "VocablyMini");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // La ventanita solo muestra Vocably.
                return !isVocably(request.getUrl());
            }

            @Override
            public void onPageFinished(WebView view, String loaded) {
                if (message.getVisibility() == View.VISIBLE && !failed) {
                    message.setVisibility(View.GONE);
                    web.setVisibility(View.VISIBLE);
                }
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (!request.isForMainFrame()) return;
                failed = true;
                web.setVisibility(View.INVISIBLE);
                message.setText(R.string.dictation_offline);
                message.setVisibility(View.VISIBLE);
            }

            private boolean failed;
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> {
                    boolean fromVocably = isVocably(request.getOrigin());
                    if (fromVocably && hasMicrophone()) request.grant(new String[] {PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    else request.deny();
                });
            }
        });

        open(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        open(intent);
    }

    private void open(Intent intent) {
        String text = intent.getStringExtra(EXTRA_TEXT);
        url = miniUrl(intent.getStringExtra(EXTRA_KIND), intent.getStringExtra(EXTRA_LANG), intent.getStringExtra(EXTRA_TONE), text);
        boolean listens = text == null || text.trim().isEmpty();
        if (listens && !hasMicrophone()) {
            // Primera vez: Android pregunta por el micrófono. La página se carga con la respuesta.
            askingPermission = true;
            requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, REQUEST_MIC);
            return;
        }
        load();
    }

    private void load() {
        // Con solo cambiar el #, la página no se recarga: se vuelve a cargar entera.
        web.loadUrl("about:blank");
        web.loadUrl(url);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode != REQUEST_MIC) return;
        askingPermission = false;
        // Con o sin permiso se carga: si se negó, la página explica cómo activarlo.
        load();
    }

    private boolean hasMicrophone() {
        return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    }

    private static boolean isVocably(Uri uri) {
        return uri != null && "https".equals(uri.getScheme()) && HOME.getHost().equals(uri.getHost());
    }

    /** Si se sale de la ventanita (botón de inicio, otra app), se cierra y suelta el micrófono. */
    @Override
    protected void onStop() {
        super.onStop();
        if (!askingPermission && !isChangingConfigurations()) finish();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.loadUrl("about:blank");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    /** Lo que la página mini puede pedirle a la ventanita. */
    private final class Bridge {
        /** Resultado de traducir o corregir: se guarda y el widget lo muestra. */
        @JavascriptInterface
        public void save(String json) {
            if (json == null || json.length() > 20000) return;
            runOnUiThread(() -> {
                if (TextWidgetStore.save(getApplicationContext(), json)) TextWidgetProvider.refreshAll(getApplicationContext());
            });
        }

        @JavascriptInterface
        public void close() {
            runOnUiThread(DictationActivity.this::finish);
        }
    }
}
