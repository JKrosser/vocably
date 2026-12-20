package com.nacho.vocably;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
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
    public void leeLaCorreccionDeEsteTexto() {
        ProcessTextActivity.Outcome outcome = ProcessTextActivity.read(FIXED, "corregir", " Ich bin gegangt\n");
        assertTrue(outcome.ok);
        assertEquals("Ich bin gegangen", outcome.text);
        assertEquals(1, outcome.changes);
        assertEquals("de", outcome.lang);
    }

    @Test
    public void alReemplazarConservaLosEspaciosDeLosCostados() {
        assertEquals(" Ich bin gegangen\n", ProcessTextActivity.keepEdges(" Ich bin gegangt\n", "Ich bin gegangen"));
        assertEquals("Ciao", ProcessTextActivity.keepEdges("Hola", "Ciao"));
    }

    @Test
    public void noUsaLaCorreccionDeOtroTextoNiBasura() {
        assertFalse(ProcessTextActivity.read(FIXED, "corregir", "Otra frase").ok);
        assertFalse(ProcessTextActivity.read("no es json", "corregir", "Ich bin gegangt").ok);
        assertFalse(ProcessTextActivity.read(FIXED, "traducir", "Ich bin gegangt").ok);
    }

    @Test
    public void traducirTraeLosCuatroTonosYCompletaLosQueFaltan() {
        String json = "{\"kind\":\"traducir\",\"source\":\"Hola\",\"sourceLang\":\"es\",\"lang\":\"it\",\"registers\":{\"chat\":\"Ciao\",\"formal\":\"Salve\"}}";
        ProcessTextActivity.Outcome outcome = ProcessTextActivity.read(json, "traducir", "Hola");
        assertTrue(outcome.ok);
        assertArrayEquals(new String[] {"Ciao", "Ciao", "Ciao", "Salve"}, outcome.tones);
    }

    @Test
    public void lasVariantesDeTonoTienenQueSerDelTextoCorregido() {
        String json = "{\"source\":\"Ich bin gegangen\",\"lang\":\"de\",\"registers\":{\"slang\":\"Bin weg\",\"chat\":\"Ich bin los\",\"neutral\":\"Ich bin gegangen\",\"formal\":\"Ich habe mich verabschiedet\"}}";
        assertArrayEquals(new String[] {"Bin weg", "Ich bin los", "Ich bin gegangen", "Ich habe mich verabschiedet"},
                ProcessTextActivity.readToneVariants(json, "Ich bin gegangen"));
        assertNull(ProcessTextActivity.readToneVariants(json, "Otro texto"));
        assertNull(ProcessTextActivity.readToneVariants("{}", "Ich bin gegangen"));
    }

    @Test
    public void elBotonFlotanteDejaQueLaPaginaDecida() {
        assertEquals("https://jkrosser.github.io/vocably/#mini=auto&a=de&tono=formal&texto=Io%20ho%20andato&fondo=1",
                ProcessTextActivity.autoUrl("de", "formal", " Io ho andato "));
        assertEquals("https://jkrosser.github.io/vocably/#mini=auto&texto=Hola&fondo=1", ProcessTextActivity.autoUrl("", "", "Hola"));
        assertEquals("corregir", ProcessTextActivity.kindOf(FIXED));
        assertNull(ProcessTextActivity.kindOf("{\"kind\":\"otra\"}"));
        assertNull(ProcessTextActivity.kindOf("no es json"));
    }

    @Test
    public void desdeElBotonFlotanteMuestraElCartelito() {
        Intent intent = new Intent().putExtra(ProcessTextActivity.EXTRA_ASSIST_TEXT, "Si, io ho andato al cinema");
        ProcessTextActivity activity = Robolectric.buildActivity(ProcessTextActivity.class, intent).create().get();
        assertEquals(View.VISIBLE, activity.findViewById(R.id.pt_pill).getVisibility());
        assertFalse(activity.isFinishing());
    }

    @Test
    public void cadaPedidoNuevoRecargaLaPagina() {
        String url = "https://jkrosser.github.io/vocably/#mini=traducir&a=en&texto=Hola&fondo=1";
        assertEquals("https://jkrosser.github.io/vocably/?n=3#mini=traducir&a=en&texto=Hola&fondo=1", ProcessTextActivity.fresh(url, 3));
        assertEquals("https://x.test/", ProcessTextActivity.fresh("https://x.test/", 1));
    }

    @Test
    public void conIdiomaElegidoNoSeDetectaNada() {
        String base = "https://jkrosser.github.io/vocably/#mini=";
        assertEquals(base + "traducir&a=en&tono=formal&texto=Hola&fondo=1", ProcessTextActivity.forcedUrl("traducir", "en", "formal", "Hola"));
        assertEquals(base + "corregir&de=de&texto=Ich%20bin&fondo=1&tonos=1", ProcessTextActivity.forcedUrl("corregir", "de", "formal", "Ich bin"));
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
