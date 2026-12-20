package com.nacho.vocably.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;

import android.content.Context;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.RemoteViews;
import android.widget.TextView;

import androidx.test.core.app.ApplicationProvider;

import com.nacho.vocably.R;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

/**
 * Arma el widget como lo haría el inicio de Android (RemoteViews.apply).
 * Si el layout usa una vista o un método que un widget no admite, este test falla
 * en vez de que el celu muestre «no se pudo agregar el widget».
 */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class WordWidgetProviderTest {

    @Test
    public void elWidgetSeArmaConLaPalabraYLosCincoIdiomas() {
        Context context = ApplicationProvider.getApplicationContext();
        RemoteViews views = WordWidgetProvider.render(context);
        View root = views.apply(context, new FrameLayout(context));
        assertNotNull(root);

        String[] word = WordWidgetProvider.currentWord(context);
        assertEquals(word[0], ((TextView) root.findViewById(R.id.widget_word)).getText().toString());
        int[] tags = {R.id.widget_tag0, R.id.widget_tag1, R.id.widget_tag2, R.id.widget_tag3, R.id.widget_tag4};
        int[] words = {R.id.widget_tr0, R.id.widget_tr1, R.id.widget_tr2, R.id.widget_tr3, R.id.widget_tr4};
        String[] codes = {"EN", "DE", "IT", "PT", "FR"};
        for (int k = 0; k < 5; k++) {
            assertEquals(codes[k], ((TextView) root.findViewById(tags[k])).getText().toString());
            assertEquals(word[k + 1], ((TextView) root.findViewById(words[k])).getText().toString());
        }
    }

    @Test
    public void todosLosColoresDeLaPaletaSeArman() {
        Context context = ApplicationProvider.getApplicationContext();
        for (int i = 0; i < 5; i++) {
            new WordWidgetProvider().onReceive(context,
                    new android.content.Intent(WordWidgetProvider.ACTION_THEME));
            assertNotNull(WordWidgetProvider.render(context).apply(context, new FrameLayout(context)));
        }
    }
}
