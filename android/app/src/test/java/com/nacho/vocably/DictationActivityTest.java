package com.nacho.vocably;

import static org.junit.Assert.assertEquals;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

/** El link que abre la ventanita tiene que ser el que entiende la web (src/features/mini/miniLink.ts). */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class DictationActivityTest {

    @Test
    public void armaElLinkDeLaPaginaMini() {
        String base = "https://jkrosser.github.io/vocably/#mini=";
        assertEquals(base + "traducir", DictationActivity.miniUrl("traducir", "", "", null));
        assertEquals(base + "traducir&a=de&tono=formal", DictationActivity.miniUrl("traducir", "de", "formal", null));
        assertEquals(base + "traducir&a=it&tono=chat&texto=%C2%BFVamos%20a%20tomar%20algo%3F%20%26%20m%C3%A1s",
                DictationActivity.miniUrl("traducir", "it", "chat", " ¿Vamos a tomar algo? & más "));
        assertEquals(base + "corregir&de=de", DictationActivity.miniUrl("corregir", "de", "", null));
    }
}
