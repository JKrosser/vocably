const explanations: Readonly<Record<string, string>> = Object.freeze({
  'FR-NOMINAL-ARTICLE-AGREEMENT': 'En français, l’article défini (le, la, les) et l’article indéfini (un, une, des) s’accordent en genre et en nombre avec le nom. Le moteur ne vérifie que les noms de son inventaire.',
  'FR-ARTICLE-ELISION': 'Devant une voyelle ou un h muet, « le », « la », « je », « me », « te », « se » et « ne » perdent leur voyelle et prennent une apostrophe : l’ami, j’aime. Le h aspiré ne permet pas l’élision : le héros.',
  'FR-NOMINAL-ADJECTIVE-AGREEMENT': 'L’adjectif s’accorde en genre et en nombre avec le nom qu’il qualifie. Les adjectifs en -e comme « rouge » ne changent qu’au pluriel.',
  'FR-VERB-PRESENT-AGREEMENT': 'Au présent de l’indicatif, la forme verbale correspond à la personne du sujet. « On » se conjugue à la troisième personne du singulier.',
})
export function explainFrenchIssue(code: string): string | undefined { return explanations[code] }
