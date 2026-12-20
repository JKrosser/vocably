package com.nacho.vocably;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;

/**
 * «Traducir con Vocably» y «Corregir con Vocably» en el menú que aparece al seleccionar texto en cualquier app.
 * Recibe el texto y abre la app en el traductor o el corrector con ese texto (MainActivity lo pasa a la web).
 */
public class ProcessTextActivity extends Activity {

    static final String EXTRA_KIND = "com.nacho.vocably.INCOMING_KIND";
    static final String EXTRA_TEXT = "com.nacho.vocably.INCOMING_TEXT";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Intent intent = getIntent();
        CharSequence text = intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT);
        if (text == null) text = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
        if (text != null && text.toString().trim().length() > 0) {
            String component = intent.getComponent() != null ? intent.getComponent().getClassName() : "";
            String kind = component.endsWith("CorrectText") ? "corregir" : "traducir";
            Intent open = new Intent(this, MainActivity.class);
            open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            open.putExtra(EXTRA_KIND, kind);
            open.putExtra(EXTRA_TEXT, text.toString());
            startActivity(open);
        }
        finish();
    }
}
