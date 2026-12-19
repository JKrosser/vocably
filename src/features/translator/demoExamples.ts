import type { MultiTranslation } from '../languages/services/multiTranslation.ts'

/**
 * Respuestas reales de Claude (Haiku 5.5), grabadas el 14/12/2026 desde la demo pública con el traductor de la app.
 * Se muestran solo si la demo no puede consultar a Claude (límite de uso, sin conexión, servidor caído),
 * y siempre rotuladas como grabadas.
 */
export type DemoExample = Readonly<{ source: string; translations: MultiTranslation }>

const v = (slang: string, chat: string, neutral: string, formal: string) => ({ slang: { text: slang }, chat: { text: chat }, neutral: { text: neutral }, formal: { text: formal } })

export const demoExamples: readonly DemoExample[] = [
  {
    source: 'Che, ¿nos tomamos unos mates mañana a la tarde?',
    translations: {
      it: v('Ehi, ci facciamo un mate domani pomeriggio?', 'Ehi, domani pomeriggio ci prendiamo un mate?', 'Ciao, ti va di bere un mate domani pomeriggio?', 'Buongiorno, le va di prendere un mate domani pomeriggio?'),
      en: v('Oi, fancy having a maté together tomorrow afternoon?', 'Oi, maté tomorrow afternoon?', 'Hey, shall we have some maté together tomorrow afternoon?', 'Would you be free to have some maté together tomorrow afternoon?'),
      de: v('Hey, hast du morgen Nachmittag Bock auf ein paar Mate?', 'Hey, morgen Nachmittag Mate trinken?', 'Hey, wollen wir morgen Nachmittag ein paar Mate zusammen trinken?', 'Hätten Sie morgen Nachmittag Lust, zusammen Mate zu trinken?'),
      'pt-BR': v('Bora tomar um chimarrão amanhã à tarde, né?', 'Amanhã à tarde a gente toma um chimarrão?', 'Amanhã à tarde, vamos tomar um chimarrão juntos?', 'Podemos tomar um chimarrão juntos amanhã à tarde?'),
    },
  },
  {
    source: '¿Me pasás la cuenta, por favor?',
    translations: {
      it: v('Mi passi il conto, dai?', 'mi passi il conto per favore?', 'Mi passi il conto, per favore?', 'Potrebbe portarmi il conto, per favore?'),
      en: v('Can I get the bill, cheers?', 'can I get the bill pls?', 'Could you bring me the bill, please?', 'Would you be so kind as to bring me the bill, please?'),
      de: v('Kannst du mir mal die Rechnung geben?', 'Kannst du mir bitte die Rechnung geben?', 'Könntest du mir bitte die Rechnung geben?', 'Könnten Sie mir bitte die Rechnung bringen?'),
      'pt-BR': v('Me passa a conta aí, por favor?', 'me passa a conta, por favor?', 'Você pode me trazer a conta, por favor?', 'O senhor poderia trazer a conta, por favor?'),
    },
  },
  {
    source: 'Perdón, llego diez minutos tarde por el tráfico.',
    translations: {
      it: v('Scusa, arrivo con dieci minuti di ritardo, colpa del traffico.', 'scusa, arrivo con 10 minuti di ritardo per il traffico', 'Scusa, arrivo dieci minuti in ritardo a causa del traffico.', 'Mi scusi, arrivo con dieci minuti di ritardo a causa del traffico.'),
      en: v("Sorry, I'm gonna be ten minutes late, stuck in traffic.", 'sorry, running 10 mins late bc of traffic', "Sorry, I'm running ten minutes late because of traffic.", "I apologise, but I'm running ten minutes late due to traffic."),
      de: v('Sorry, ich komm zehn Minuten zu spät, wegen dem Verkehr.', 'sorry, komm 10 Min zu spät, wegen dem Verkehr', 'Entschuldige, ich komme wegen des Verkehrs zehn Minuten zu spät.', 'Entschuldigen Sie bitte, ich komme wegen des Verkehrs zehn Minuten zu spät.'),
      'pt-BR': v('Foi mal, vou chegar dez minutinhos atrasado por causa do trânsito.', 'Foi mal, chego 10 min atrasado por causa do trânsito', 'Desculpa, vou chegar dez minutos atrasado por causa do trânsito.', 'Peço desculpas, vou chegar dez minutos atrasado devido ao trânsito.'),
    },
  },
  {
    source: 'Estoy buscando departamento cerca del centro.',
    translations: {
      it: v('Sto cercando un appartamento vicino al centro.', 'Sto cercando appartamento vicino al centro', 'Sto cercando un appartamento vicino al centro.', 'Sto cercando un appartamento nelle vicinanze del centro.'),
      en: v("I'm after a flat near the city centre, somewhere close to town.", 'looking for a flat near the city centre', "I'm looking for a flat near the city centre.", 'I am currently looking for a flat close to the city centre.'),
      de: v("Ich such gerade 'ne Wohnung in der Nähe vom Zentrum.", "Ich such grad 'ne Wohnung in Zentrumsnähe.", 'Ich suche eine Wohnung in der Nähe der Innenstadt.', 'Ich suche gerade eine Wohnung in der Nähe des Stadtzentrums.'),
      'pt-BR': v('Tô atrás de um apê perto do centro.', 'tô procurando apê perto do centro', 'Estou procurando um apartamento perto do centro.', 'Estou procurando um apartamento próximo ao centro.'),
    },
  },
]

const normalize = (text: string) => text.trim().toLocaleLowerCase('es').replace(/[¿?¡!.,]/gu, '').replace(/\s+/gu, ' ')

/** La traducción grabada de una frase de ejemplo, si la frase es una de ellas. */
export function recordedTranslation(text: string): MultiTranslation | undefined {
  const key = normalize(text)
  return demoExamples.find((example) => normalize(example.source) === key)?.translations
}
