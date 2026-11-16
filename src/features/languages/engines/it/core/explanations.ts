const explanations: Readonly<Record<string, string>> = Object.freeze({
  'IT-NOMINAL-ARTICLE-FORM': 'In italiano l’articolo determinativo e quello indeterminativo singolare concordano con il genere e il numero del nome; per il maschile, alcune forme dipendono anche dal suono iniziale della parola. Il controllo è limitato ai nomi registrati dal motore.',
  'IT-NOMINAL-ADJECTIVE-AGREEMENT': 'L’articolo e l’aggettivo concordano con il nome in genere e numero. Il motore controlla solo le forme aggettivali e nominali presenti nel suo inventario.',
  'IT-VERB-PRESENT-AGREEMENT': 'La forma del presente indicativo deve corrispondere alla persona e al numero del soggetto espresso. Il controllo copre solo pronomi e forme verbali registrati.',
})
export function explainItalianIssue(code: string): string | undefined { return explanations[code] }
