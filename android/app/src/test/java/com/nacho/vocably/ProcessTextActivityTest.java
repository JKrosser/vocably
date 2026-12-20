package com.nacho.vocably;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.content.ComponentName;
import android.content.Intent;
import android.view.View;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

/** «Corregir / Traducir con Vocably» sobre el texto elegido en otra app. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class ProcessTextActivityTest {

    private static final String FIXED = "{\"kind\":\"corregir\",\"lang\":\"de\",\"original\":\"Ich bin gegangt\",\"corrected\":\"Ich bin gegangen\",\"changes\":1}";

    private static Intent selection(String alias, String text, boolean readOnly) {
        return new Intent(Intent.ACTION_PROCESS_TEXT)
                .setComponent(new ComponentName("com.nacho.vocably", "com.nacho.vocably." + alias))
                .putExtra(Intent.EXTRA_PROCESS_TEXT, text)
                .putExtra(Intent.EXTRA_PROCESS_TEXT_READONLY, readOnly);
    }

    @Test
    public void corregirUnTextoEditableLoReemplazaYConservaLosEspacios() {
        ProcessTextActivity.Outcome outcome = ProcessTextActivity.decide(FIXED, "corregir", " Ich bin gegangt\n", true, "chat");
        assertEquals(ProcessTextActivity.Outcome.REPLACE, outcome.action);
        assertEquals(" Ich bin gegangen\n", outcome.text);
        assertEquals(1, outcome.changes);
    }

    @Test
    public void corregirUnTextoQueNoSeEditaSoloLoMuestra() {
        ProcessTextActivity.Outcome outcome = ProcessTextActivity.decide(FIXED, "corregir", "Ich bin gegangt", false, "chat");
        assertEquals(ProcessTextActivity.Outcome.SHOW, outcome.action);
        assertEquals("Ich bin gegangen", outcome.text);
    }

    @Test
    public void sinErroresNoTocaElTexto() {
        String same = "{\"kind\":\"corregir\",\"lang\":\"it\",\"original\":\"Ciao a tutti\",\"corrected\":\"Ciao a tutti\",\"changes\":0}";
        assertEquals(ProcessTextActivity.Outcome.NOTHING_TO_FIX, ProcessTextActivity.decide(same, "corregir", "Ciao a tutti", true, "chat").action);
    }

    @Test
    public void noReemplazaConLaCorreccionDeOtroTextoNiConBasura() {
        assertEquals(ProcessTextActivity.Outcome.FAILED, ProcessTextActivity.decide(FIXED, "corregir", "Otra frase", true, "chat").action);
        assertEquals(ProcessTextActivity.Outcome.FAILED, ProcessTextActivity.decide("no es json", "corregir", "Ich bin gegangt", true, "chat").action);
        assertEquals(ProcessTextActivity.Outcome.FAILED, ProcessTextActivity.decide(FIXED, "traducir", "Ich bin gegangt", true, "chat").action);
    }

    @Test
    public void traducirNuncaReemplazaSinPreguntar() {
        String json = "{\"kind\":\"traducir\",\"source\":\"Hola\",\"sourceLang\":\"es\",\"lang\":\"it\",\"registers\":{\"chat\":\"Ciao\",\"formal\":\"Salve\"}}";
        ProcessTextActivity.Outcome formal = ProcessTextActivity.decide(json, "traducir", "Hola", true, "formal");
        assertEquals(ProcessTextActivity.Outcome.SHOW, formal.action);
        assertEquals("Salve", formal.text);
        assertEquals("Ciao", ProcessTextActivity.decide(json, "traducir", "Hola", true, "slang").text);
    }

    @Test
    public void alElegirTextoMuestraElCartelitoSinAbrirLaApp() {
        ProcessTextActivity activity = Robolectric.buildActivity(ProcessTextActivity.class, selection("CorrectText", "Ich bin gegangt", false)).create().get();
        assertEquals(View.VISIBLE, activity.findViewById(R.id.pt_pill).getVisibility());
        assertEquals(View.GONE, activity.findViewById(R.id.pt_card).getVisibility());
        assertEquals(null, shadowOf(activity).getNextStartedActivity());
    }

    @Test
    public void unTextoDemasiadoLargoVaALaApp() {
        StringBuilder longText = new StringBuilder();
        while (longText.length() <= ProcessTextActivity.MAX_CHARS) longText.append("parola ");
        ProcessTextActivity activity = Robolectric.buildActivity(ProcessTextActivity.class, selection("CorrectText", longText.toString(), false)).create().get();
        Intent opened = shadowOf(activity).getNextStartedActivity();
        assertNotNull(opened);
        assertEquals("corregir", opened.getStringExtra(ProcessTextActivity.EXTRA_KIND));
        assertTrue(activity.isFinishing());
    }
}
