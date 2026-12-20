package com.nacho.vocably.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.content.Intent;
import android.text.Spanned;
import android.text.style.StrikethroughSpan;
import android.view.View;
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

    @Test
    public void vacioSeArmaYInvitaADictar() {
        View root = armar();
        assertEquals(context.getString(R.string.tw_empty_result), texto(root, R.id.tw_tr_result));
        assertEquals(context.getString(R.string.tw_empty_correction), texto(root, R.id.tw_cx_text));
        assertEquals(0, ((ViewFlipper) root.findViewById(R.id.tw_flipper)).getDisplayedChild());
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
        assertEquals(1, ((ViewFlipper) root.findViewById(R.id.tw_flipper)).getDisplayedChild());
        assertEquals("2 correcciones · Alemán", texto(root, R.id.tw_cx_meta));
        CharSequence shown = ((TextView) root.findViewById(R.id.tw_cx_text)).getText();
        assertEquals("Ich habe bin gestern nach Hause gegangt. gegangen.", shown.toString());
        Spanned spans = (Spanned) shown;
        StrikethroughSpan[] struck = spans.getSpans(0, shown.length(), StrikethroughSpan.class);
        assertEquals(2, struck.length);
        assertEquals("habe", shown.subSequence(spans.getSpanStart(struck[0]), spans.getSpanEnd(struck[0])).toString());

        tocar(TextWidgetProvider.ACTION_PAGE, 0);
        assertEquals(0, ((ViewFlipper) armar().findViewById(R.id.tw_flipper)).getDisplayedChild());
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
