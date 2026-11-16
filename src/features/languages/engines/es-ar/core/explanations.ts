const explanations: Readonly<Record<string, string>> = Object.freeze({
  'ESAR-ORTHO-MISSING-OPEN-QUESTION': 'La ortografía académica establece que los signos de interrogación son dobles: la pregunta directa lleva apertura «¿» y cierre «?».',
  'ESAR-ORTHO-MISSING-OPEN-EXCLAMATION': 'La ortografía académica establece que los signos de exclamación son dobles: la exclamación directa lleva apertura «¡» y cierre «!».',
  'ESAR-ORTHO-MISSING-CLOSE': 'La ortografía académica establece que los signos de interrogación y exclamación son dobles y deben cerrar el enunciado correspondiente.',
  'ESAR-VOSEO-SOS-ACCENT': 'El DPD registra «sos» como forma rioplatense de presente de «ser» y señala expresamente «sós» como forma no propia de la norma culta.',
  'ESAR-VOSEO-REGISTER-COMIS': 'El DPD distingue modalidades voseantes: «comís» aparece en otras zonas, mientras que para la norma culta rioplatense documenta «comés». Es una diferencia de registro/variedad, no un error general del español.',
  'ESAR-VOSEO-PRETERITE-CANTASTES': 'El DPD indica que en el pretérito perfecto simple se prefiere la forma singular sin -s («cantaste»); la terminación con -s recibe valoración negativa.',
  'ESAR-VOSEO-PRETERITE-COMISTES': 'El DPD indica que en el pretérito perfecto simple se prefiere la forma singular sin -s («comiste»); la terminación con -s recibe valoración negativa.',
  'ESAR-VOSEO-PRETERITE-VIVISTES': 'El DPD indica que en el pretérito perfecto simple se prefiere la forma singular sin -s («viviste»); la terminación con -s recibe valoración negativa.',
})

export function explainKnownIssue(code: string): string | undefined { return explanations[code] }
