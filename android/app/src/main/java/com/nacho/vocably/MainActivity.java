package com.nacho.vocably;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;
import com.nacho.vocably.assist.VocablyAssistService;
import com.nacho.vocably.widget.TextWidgetProvider;
import com.nacho.vocably.widget.TextWidgetStore;
import com.nacho.vocably.widget.WordWidgetProvider;

public class MainActivity extends BridgeActivity {

    public static final String FALLBACK_URL = "https://jkrosser.github.io/vocably/";
    /** Qué pantalla abrir («traducir» o «corregir») y con qué texto: lo mandan el menú de texto seleccionado y el widget. */
    public static final String EXTRA_KIND = ProcessTextActivity.EXTRA_KIND;
    public static final String EXTRA_TEXT = ProcessTextActivity.EXTRA_TEXT;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Voz de Android para los parlantes de la app (el WebView no trae speechSynthesis).
        registerPlugin(VocablySpeechPlugin.class);
        super.onCreate(savedInstanceState);
        // El widget «Traductor y corrector» muestra lo último traducido o corregido, también si se hizo en la app.
        if (getBridge() != null) getBridge().getWebView().addJavascriptInterface(new WidgetBridge(), "VocablyMini");
        openIncoming(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        openIncoming(intent);
    }

    /** Texto elegido en otra app: abre la web en #traducir=… o #corregir=… (src/features/share/incomingText.ts). */
    private void openIncoming(Intent intent) {
        if (intent == null || getBridge() == null) return;
        String kind = intent.getStringExtra(ProcessTextActivity.EXTRA_KIND);
        String text = intent.getStringExtra(ProcessTextActivity.EXTRA_TEXT);
        if (kind == null) return;
        // Sin texto (el «Escribir» del widget): abre el traductor o el corrector vacío.
        if (text == null) text = "";
        intent.removeExtra(ProcessTextActivity.EXTRA_KIND);
        intent.removeExtra(ProcessTextActivity.EXTRA_TEXT);

        String base = getBridge().getConfig().getServerUrl();
        if (base == null || base.isEmpty()) base = FALLBACK_URL;
        int cut = base.indexOf('#');
        if (cut >= 0) base = base.substring(0, cut);
        final String url = base + "#" + kind + "=" + Uri.encode(text);
        final WebView webView = getBridge().getWebView();
        webView.post(() -> webView.loadUrl(url));
    }

    /** Lo que la web le puede pasar al widget desde la app (src/features/mini/miniLink.ts). */
    private final class WidgetBridge {
        @JavascriptInterface
        public void save(String json) {
            if (json == null || json.length() > 20000) return;
            runOnUiThread(() -> {
                if (TextWidgetStore.save(getApplicationContext(), json)) TextWidgetProvider.refreshAll(getApplicationContext());
            });
        }

        /** Idioma base elegido en la app: la ventanita, el botón flotante y los widgets pasan a ese idioma. */
        @JavascriptInterface
        public void setLanguage(String tag) {
            if (!AppLanguage.set(getApplicationContext(), tag)) return;
            runOnUiThread(() -> {
                TextWidgetProvider.refreshAll(getApplicationContext());
                WordWidgetProvider.refreshAll(getApplicationContext());
            });
        }

        /** Botón flotante (src/features/assist/): si está activado, y accesos directos a los ajustes para activarlo. */
        @JavascriptInterface
        public boolean assistEnabled() {
            return VocablyAssistService.isEnabled(getApplicationContext());
        }

        @JavascriptInterface
        public void openAssistSettings() {
            runOnUiThread(() -> VocablyAssistService.openSettings(MainActivity.this));
        }

        @JavascriptInterface
        public void openAppSettings() {
            runOnUiThread(() -> VocablyAssistService.openAppSettings(MainActivity.this));
        }
    }
}
