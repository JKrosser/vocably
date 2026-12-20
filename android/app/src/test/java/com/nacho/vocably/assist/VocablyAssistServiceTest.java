package com.nacho.vocably.assist;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

/** Botón flotante: cuándo aparece y cómo arma el texto que deja en el campo. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class VocablyAssistServiceTest {

    @Test
    public void apareceSoloSiHayAlgoEscritoConLetras() {
        assertTrue(VocablyAssistService.worthShowing("Ciao a tutti"));
        assertFalse(VocablyAssistService.worthShowing(null));
        assertFalse(VocablyAssistService.worthShowing("  ok "));
        assertFalse(VocablyAssistService.worthShowing("12345 !!"));
        StringBuilder longText = new StringBuilder();
        while (longText.length() <= 2000) longText.append("parola ");
        assertFalse(VocablyAssistService.worthShowing(longText));
    }

    @Test
    public void reemplazaTodoElCampoOSoloLoSeleccionado() {
        assertEquals("Sì, sono andato", VocablyAssistService.compose("Si, io ho andato", 0, 16, "Sì, sono andato"));
        assertEquals("Hola. Sono andato. Chau", VocablyAssistService.compose("Hola. Io ho andato. Chau", 6, 18, "Sono andato"));
        // Índices fuera de rango no rompen nada.
        assertEquals("nuevo", VocablyAssistService.compose("viejo", -3, 99, "nuevo"));
    }

    @Test
    public void encuentraElTramoAunqueElCampoHayaCambiado() {
        // Campo igual que al tocar el botón: el mismo lugar.
        org.junit.Assert.assertArrayEquals(new int[] {6, 18}, VocablyAssistService.rangeIn("Hola. Io ho andato. Chau", "Hola. Io ho andato. Chau", 6, 18));
        // Se escribió algo adelante: el tramo se corrió.
        org.junit.Assert.assertArrayEquals(new int[] {10, 22}, VocablyAssistService.rangeIn("Ey! Hola. Io ho andato. Chau", "Hola. Io ho andato. Chau", 6, 18));
        // Dos veces el mismo tramo: gana el más cercano a donde estaba.
        org.junit.Assert.assertArrayEquals(new int[] {5, 9}, VocablyAssistService.rangeIn("ciao ciao!", "ciao ciao", 5, 9));
        // El tramo ya no está: no se toca nada.
        org.junit.Assert.assertNull(VocablyAssistService.rangeIn("otra cosa", "Hola. Io ho andato. Chau", 6, 18));
        org.junit.Assert.assertNull(VocablyAssistService.rangeIn(null, "hola", 0, 4));
    }

    @Test
    public void sinElBotonActivoNoReemplaza() {
        assertFalse(VocablyAssistService.replace("texto"));
    }

    @Test
    public void reconoceSiEstaActivadoEnAccesibilidad() {
        android.content.ComponentName service = new android.content.ComponentName("com.nacho.vocably", "com.nacho.vocably.assist.VocablyAssistService");
        assertTrue(VocablyAssistService.enabledIn("com.otra/.Servicio:com.nacho.vocably/.assist.VocablyAssistService", service));
        assertTrue(VocablyAssistService.enabledIn("com.nacho.vocably/com.nacho.vocably.assist.VocablyAssistService", service));
        assertFalse(VocablyAssistService.enabledIn("com.otra/.Servicio", service));
        assertFalse(VocablyAssistService.enabledIn(null, service));
        assertFalse(VocablyAssistService.enabledIn("", service));
    }

    @Test
    public void alArrastrarloElBotonNoSeSaleDeLaPantalla() {
        org.junit.Assert.assertArrayEquals(new int[] {500, 900}, VocablyAssistService.clamp(500, 900, 100, 1080, 2400, 80));
        org.junit.Assert.assertArrayEquals(new int[] {980, 2300}, VocablyAssistService.clamp(5000, 5000, 100, 1080, 2400, 80));
        org.junit.Assert.assertArrayEquals(new int[] {0, 80}, VocablyAssistService.clamp(-40, -40, 100, 1080, 2400, 80));
    }
}
