package com.nacho.vocably;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Voz de Android para los parlantes de la app (el WebView no trae speechSynthesis).
        registerPlugin(VocablySpeechPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
