package com.nacho.vocably.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.TextView;

import androidx.test.core.app.ApplicationProvider;

import com.nacho.vocably.AppLanguage;
import com.nacho.vocably.ProcessTextActivity;
import com.nacho.vocably.R;

import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

/** El idioma base elegido en la app manda sobre el del celu (acá, español) en la ventanita y los widgets. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class AppLanguageTest {

    private static final int[] WORDS = {R.id.widget_tr0, R.id.widget_tr1, R.id.widget_tr2, R.id.widget_tr3, R.id.widget_tr4};
    private static final int[] TAGS = {R.id.widget_tag0, R.id.widget_tag1, R.id.widget_tag2, R.id.widget_tag3, R.id.widget_tag4};

    private Context context;

    @Before
    public void limpiar() {
        context = ApplicationProvider.getApplicationContext();
        context.getSharedPreferences("vocably_language", Context.MODE_PRIVATE).edit().clear().commit();
        TextWidgetStore.prefs(context).edit().clear().commit();
    }

    private static String texto(View root, int id) {
        return ((TextView) root.findViewById(id)).getText().toString();
    }

    @Test
    public void sinElegirSigueAlCeluYDespuesAlIdiomaBase() {
        assertEquals("es", AppLanguage.get(context));
        assertTrue(AppLanguage.set(context, "pt-BR"));
        assertEquals("pt", AppLanguage.get(context));
        assertFalse(AppLanguage.set(context, "pt-BR"));
        assertFalse(AppLanguage.set(context, "ja"));
        assertFalse(AppLanguage.set(context, null));
        assertEquals("pt", AppLanguage.get(context));
        assertTrue(AppLanguage.set(context, "es-AR"));
        assertEquals("Traducir", AppLanguage.wrap(context).getString(R.string.tw_translate));
    }

    @Test
    @Config(qualifiers = "ja")
    public void unCeluEnOtroIdiomaArrancaEnEspaniol() {
        assertEquals("es", AppLanguage.get(context));
        assertEquals("Corregir", AppLanguage.wrap(context).getString(R.string.tw_correct));
    }

    @Test
    public void cadaIdiomaTraduceTodosLosTextos() throws IllegalAccessException {
        // Textos que son iguales en español y en otro idioma.
        java.util.List<String> same = java.util.Arrays.asList("app_name", "title_activity_main", "package_name", "custom_url_scheme",
                "pt_lang", "pt_tone_slang", "pt_tone_chat", "pt_tone_neutral", "pt_tone_formal", "pt_copy", "pt_copied", "pt_working", "tw_lang_empty");
        for (String lang : new String[] {"en", "de", "it", "pt", "fr"}) {
            AppLanguage.set(context, "es");
            Context spanish = AppLanguage.wrap(context);
            AppLanguage.set(context, lang);
            Context other = AppLanguage.wrap(context);
            for (java.lang.reflect.Field field : R.string.class.getFields()) {
                String name = field.getName();
                if (!name.matches("(widget|process|tw|dictation|pt|assist|voice)_.*") || same.contains(name)) continue;
                int id = field.getInt(null);
                assertNotEquals(lang + " " + name, spanish.getString(id), other.getString(id));
            }
            assertEquals(6, other.getResources().getStringArray(R.array.lang_names).length);
            assertEquals(5, other.getResources().getStringArray(R.array.theme_names).length);
        }
    }

    @Test
    public void laPalabraDelDiaVaEnElIdiomaBaseYLosOtrosCincoAlLado() {
        String[] codes = {"ES", "EN", "DE", "IT", "PT", "FR"};
        for (int base = 0; base < codes.length; base++) {
            AppLanguage.set(context, TextWidgetStore.LANGS[base]);
            View root = WordWidgetProvider.render(context).apply(context, new FrameLayout(context));
            String[] word = WordWidgetProvider.currentWord(context);
            assertEquals(word[base], texto(root, R.id.widget_word));
            assertEquals(AppLanguage.wrap(context).getString(R.string.widget_title), texto(root, R.id.widget_title));
            for (int k = 0, column = 0; k < WORDS.length; k++, column++) {
                if (column == base) column++;
                assertEquals(codes[column], texto(root, TAGS[k]));
                assertEquals(word[column], texto(root, WORDS[k]));
            }
        }
    }

    @Test
    public void elTraductorYElCorrectorSalenEnAleman() {
        AppLanguage.set(context, "de");
        View root = TextWidgetProvider.render(context).apply(context, new FrameLayout(context));
        assertEquals("Übersetzen", texto(root, R.id.tw_tab_tr));
        assertEquals("Prüfen", texto(root, R.id.tw_tab_cx));
        assertEquals("Deine Übersetzung erscheint hier", texto(root, R.id.tw_tr_result));
        assertEquals("Formell", texto(root, R.id.tw_tone3));

        TextWidgetStore.save(context, "{\"kind\":\"corregir\",\"lang\":\"it\",\"original\":\"Io ho andato\",\"corrected\":\"Io sono andato\",\"changes\":1}");
        root = TextWidgetProvider.render(context).apply(context, new FrameLayout(context));
        assertEquals("1 Korrektur · Italienisch", texto(root, R.id.tw_cx_label));
        assertEquals("Schreiben", texto(root, R.id.tw_cx_write));
        assertEquals("Prüfen: Italienisch. Tippe, um die Sprache zu wechseln", root.findViewById(R.id.tw_lang).getContentDescription().toString());
    }

    @Test
    public void laVentanitaDelBotonFlotanteSaleEnFrances() {
        AppLanguage.set(context, "fr");
        Intent intent = new Intent().putExtra(ProcessTextActivity.EXTRA_ASSIST_TEXT, "Io ho andato al cinema");
        ProcessTextActivity activity = Robolectric.buildActivity(ProcessTextActivity.class, intent).create().get();
        assertEquals("Un instant…", ((TextView) activity.findViewById(R.id.pt_working)).getText().toString());
        assertEquals("Remplacer", ((TextView) activity.findViewById(R.id.pt_replace)).getText().toString());
        assertEquals("Corriger", ((TextView) activity.findViewById(R.id.pt_tab_correct)).getText().toString());
    }
}
