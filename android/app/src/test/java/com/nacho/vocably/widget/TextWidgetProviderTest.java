package com.nacho.vocably.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertSame;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.content.Intent;
import android.text.Spanned;
import android.text.style.StrikethroughSpan;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.ViewFlipper;


import androidx.test.core.app.ApplicationProvider;

import com.nacho.vocably.R;

import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

/**
 * Arma el widget «Traductor y corrector» como lo haría el inicio de Android (RemoteViews.apply):
 * si el layout usa algo que un widget no admite, falla acá y no en el celu.
 */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class TextWidgetProviderTest {

    private static final String TRANSLATION = "{\"kind\":\"traducir\",\"source\":\"¿Vamos a tomar algo?\",\"sourceLang\":\"es\",\"lang\":\"en\","
            + "\"registers\":{\"slang\":\"Down for a drink?\",\"chat\":\"Want to grab a drink?\",\"neutral\":\"Shall we go for a drink?\",\"formal\":\"Would you like to go for a drink?\"}}";
    private static final String CORRECTION = "{\"kind\":\"corregir\",\"lang\":\"de\",\"original\":\"Ich habe gestern nach Hause gegangt.\","
            + "\"corrected\":\"Ich bin gestern nach Hause gegangen.\",\"changes\":2}";

    private Context context;

    @Before
    public void limpiar() {
        context = ApplicationProvider.getApplicationContext();
        TextWidgetStore.prefs(context).edit().clear().commit();
    }

    private View armar() {
        View root = TextWidgetProvider.render(context).apply(context, new FrameLayout(context));
        assertNotNull(root);
        return root;
    }

    private static String texto(View root, int id) {
        return ((TextView) root.findViewById(id)).getText().toString();
    }

    private void tocar(String action, int value) {
        new TextWidgetProvider().onReceive(context, new Intent(action).putExtra(TextWidgetProvider.EXTRA_VALUE, value));
    }

    /** El único contenedor a la vista: tw_static cuando está quieto, o el ViewFlipper que anima el cambio. */
    private static ViewGroup contenedor(View root) {
        ViewGroup found = null;
        for (int id : new int[] {R.id.tw_static, R.id.tw_flip_right, R.id.tw_flip_left}) {
            ViewGroup group = root.findViewById(id);
            if (group.getVisibility() != View.VISIBLE) {
                assertEquals(0, group.getChildCount());
                continue;
            }
            assertNull(found);
            found = group;
        }
        assertNotNull(found);
        return found;
    }

    /** Página a la vista: 0 Traducir, 1 Corregir. */
    private static int pagina(View root) {
        ViewGroup group = contenedor(root);
        View shown = group instanceof ViewFlipper ? ((ViewFlipper) group).getCurrentView() : group.getChildAt(0);
        assertNotNull(shown);
        return shown.getId() == R.id.tw_page_cx ? 1 : 0;
    }

    @Test
    public void vacioSeArmaYInvitaADictar() {
        View root = armar();
        assertEquals(0, pagina(root));
        assertEquals(context.getString(R.string.tw_empty_result), texto(root, R.id.tw_tr_result));
        tocar(TextWidgetProvider.ACTION_PAGE, 1);
        root = armar();
        assertEquals(1, pagina(root));
        assertEquals(context.getString(R.string.tw_empty_correction), texto(root, R.id.tw_cx_text));
    }

    @Test
    public void alCambiarDePestaniaLaPaginaNuevaEntraDesdeSuLado() {
        // Hacia «Corregir» (a la derecha): sale Traducir, entra Corregir, en el contenedor que entra desde la derecha.
        TextWidgetStore.prefs(context).edit().putInt(TextWidgetStore.KEY_PAGE, 1).commit();
        View root = TextWidgetProvider.render(context, 0).apply(context, new FrameLayout(context));
        ViewFlipper right = root.findViewById(R.id.tw_flip_right);
        assertSame(right, contenedor(root));
        assertEquals(2, right.getChildCount());
        assertEquals(R.id.tw_page_tr, right.getChildAt(0).getId());
        assertEquals(R.id.tw_page_cx, right.getCurrentView().getId());

        // De vuelta a «Traducir» (a la izquierda): el otro contenedor.
        TextWidgetStore.prefs(context).edit().putInt(TextWidgetStore.KEY_PAGE, 0).commit();
        root = TextWidgetProvider.render(context, 1).apply(context, new FrameLayout(context));
        ViewFlipper left = root.findViewById(R.id.tw_flip_left);
        assertSame(left, contenedor(root));
        assertEquals(R.id.tw_page_cx, left.getChildAt(0).getId());
        assertEquals(R.id.tw_page_tr, left.getCurrentView().getId());

        // Quieto no hay ViewFlipper a la vista: cambiar el tono no repite el deslizamiento.
        root = armar();
        assertSame(root.findViewById(R.id.tw_static), contenedor(root));
    }

    @Test
    public void elMismoWidgetSeActualizaSinRomperse() {
        // El inicio de Android reutiliza la vista del widget en cada actualización (reapply).
        TextWidgetStore.save(context, TRANSLATION);
        View root = TextWidgetProvider.render(context).apply(context, new FrameLayout(context));
        for (int vuelta = 0; vuelta < 3; vuelta++) {
            tocar(TextWidgetProvider.ACTION_PAGE, 1);
            TextWidgetProvider.render(context, 0).reapply(context, root);
            assertSame(root.findViewById(R.id.tw_flip_right), contenedor(root));
            assertEquals(1, pagina(root));
            TextWidgetProvider.render(context).reapply(context, root);
            assertSame(root.findViewById(R.id.tw_static), contenedor(root));
            assertEquals(1, pagina(root));

            tocar(TextWidgetProvider.ACTION_PAGE, 0);
            TextWidgetProvider.render(context, 1).reapply(context, root);
            assertSame(root.findViewById(R.id.tw_flip_left), contenedor(root));
            assertEquals(0, pagina(root));
            tocar(TextWidgetProvider.ACTION_TONE, vuelta);
            TextWidgetProvider.render(context).reapply(context, root);
            assertEquals(0, pagina(root));
            assertEquals(1, ((ViewGroup) root.findViewById(R.id.tw_static)).getChildCount());
        }
    }

    @Test
    public void muestraLaTraduccionYLosChipsCambianElTono() {
        assertTrue(TextWidgetStore.save(context, TRANSLATION));
        View root = armar();
        assertEquals("«¿Vamos a tomar algo?»", texto(root, R.id.tw_tr_source));
        assertEquals("Want to grab a drink?", texto(root, R.id.tw_tr_result));
        assertEquals("EN ›", texto(root, R.id.tw_lang));

        tocar(TextWidgetProvider.ACTION_TONE, 3);
        assertEquals("Would you like to go for a drink?", texto(armar(), R.id.tw_tr_result));
        tocar(TextWidgetProvider.ACTION_TONE, 0);
        assertEquals("Down for a drink?", texto(armar(), R.id.tw_tr_result));
    }

    @Test
    public void otroIdiomaDeLaMismaFraseSeSumaYOtraFraseEmpiezaDeCero() {
        TextWidgetStore.save(context, TRANSLATION);
        TextWidgetStore.save(context, TRANSLATION.replace("\"lang\":\"en\"", "\"lang\":\"de\"").replace("Want to grab a drink?", "Lust auf einen Drink?"));
        assertEquals("Lust auf einen Drink?", texto(armar(), R.id.tw_tr_result));
        tocar(TextWidgetProvider.ACTION_LANG, TextWidgetStore.langIndex("en"));
        assertEquals("Want to grab a drink?", texto(armar(), R.id.tw_tr_result));

        TextWidgetStore.save(context, TRANSLATION.replace("¿Vamos a tomar algo?", "Otra frase").replace("\"lang\":\"en\"", "\"lang\":\"it\""));
        assertEquals(null, TextWidgetStore.translation(TextWidgetStore.prefs(context), "en", "chat"));
    }

    @Test
    public void elIdiomaQueSigueSalteaElDelOriginal() {
        assertEquals("en", TextWidgetProvider.nextLang("es", "es"));
        assertEquals("de", TextWidgetProvider.nextLang("en", "es"));
        assertEquals("en", TextWidgetProvider.nextLang("fr", "es"));
        assertEquals("es", TextWidgetProvider.nextLang("fr", "en"));
    }

    @Test
    public void muestraLaCorreccionTachadaYPasaALaPaginaDelCorrector() {
        assertTrue(TextWidgetStore.save(context, CORRECTION));
        View root = armar();
        assertEquals(1, pagina(root));
        assertEquals("2 correcciones · Alemán", texto(root, R.id.tw_cx_label));
        // Sin elegir idioma todavía, el chip muestra el de la última corrección.
        assertEquals("DE ›", texto(root, R.id.tw_lang));
        CharSequence shown = ((TextView) root.findViewById(R.id.tw_cx_text)).getText();
        assertEquals("Ich habe bin gestern nach Hause gegangt. gegangen.", shown.toString());
        Spanned spans = (Spanned) shown;
        StrikethroughSpan[] struck = spans.getSpans(0, shown.length(), StrikethroughSpan.class);
        assertEquals(2, struck.length);
        assertEquals("habe", shown.subSequence(spans.getSpanStart(struck[0]), spans.getSpanEnd(struck[0])).toString());

        tocar(TextWidgetProvider.ACTION_PAGE, 0);
        assertEquals(0, pagina(armar()));
    }

    @Test
    public void elChipDelCorrectorVaPasandoPorLosIdiomas() {
        TextWidgetStore.prefs(context).edit().putInt(TextWidgetStore.KEY_PAGE, 1).commit();
        assertEquals("Idioma ›", texto(armar(), R.id.tw_lang));
        tocar(TextWidgetProvider.ACTION_CX_LANG, TextWidgetStore.langIndex("it"));
        assertEquals("IT ›", texto(armar(), R.id.tw_lang));
        assertEquals("en", TextWidgetProvider.nextReviewLang("it"));
        assertEquals("it", TextWidgetProvider.nextReviewLang("fr"));
        tocar(TextWidgetProvider.ACTION_CX_LANG, TextWidgetStore.langIndex("de"));
        assertEquals("DE ›", texto(armar(), R.id.tw_lang));
        // En la página Traducir el chip sigue siendo el del traductor.
        tocar(TextWidgetProvider.ACTION_PAGE, 0);
        assertEquals("EN ›", texto(armar(), R.id.tw_lang));
    }

    @Test
    public void mientrasTraduceAOtroIdiomaElWidgetMuestraQueCarga() {
        TextWidgetStore.save(context, TRANSLATION);
        View root = armar();
        assertEquals(View.GONE, root.findViewById(R.id.tw_tr_loading).getVisibility());
        assertEquals(View.VISIBLE, root.findViewById(R.id.tw_tr_speak).getVisibility());

        TextWidgetStore.setLoading(context, "de");
        root = armar();
        assertEquals(View.VISIBLE, root.findViewById(R.id.tw_tr_loading).getVisibility());
        assertEquals(View.GONE, root.findViewById(R.id.tw_tr_speak).getVisibility());
        assertEquals("DE ›", texto(root, R.id.tw_lang));
        assertEquals("Want to grab a drink?", texto(root, R.id.tw_tr_result));

        // Llega la traducción: deja de cargar y muestra el idioma nuevo.
        TextWidgetStore.save(context, TRANSLATION.replace("\"lang\":\"en\"", "\"lang\":\"de\"").replace("Want to grab a drink?", "Lust auf einen Drink?"));
        root = armar();
        assertEquals(View.GONE, root.findViewById(R.id.tw_tr_loading).getVisibility());
        assertEquals("Lust auf einen Drink?", texto(root, R.id.tw_tr_result));

        // Una carga que quedó colgada no deja el widget trabado.
        TextWidgetStore.prefs(context).edit().putString(TextWidgetStore.KEY_LOADING_LANG, "it")
                .putLong(TextWidgetStore.KEY_LOADING_AT, System.currentTimeMillis() - 2 * TextWidgetStore.LOADING_MAX_MS).commit();
        assertEquals(View.GONE, armar().findViewById(R.id.tw_tr_loading).getVisibility());
    }

    @Test
    public void copiarDejaElTextoCorregidoEnElPortapapeles() {
        TextWidgetStore.save(context, CORRECTION);
        tocar(TextWidgetProvider.ACTION_COPY, 0);
        android.content.ClipboardManager clipboard = (android.content.ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
        assertEquals("Ich bin gestern nach Hause gegangen.", clipboard.getPrimaryClip().getItemAt(0).getText().toString());
    }

    @Test
    public void rechazaResultadosRotos() {
        assertFalse(TextWidgetStore.save(context, "no es json"));
        assertFalse(TextWidgetStore.save(context, "{\"kind\":\"otra\"}"));
        assertFalse(TextWidgetStore.save(context, "{\"kind\":\"traducir\",\"source\":\"hola\",\"lang\":\"xx\",\"registers\":{\"chat\":\"hi\"}}"));
        assertFalse(TextWidgetStore.save(context, "{\"kind\":\"corregir\",\"original\":\"\",\"corrected\":\"\"}"));
    }
}
