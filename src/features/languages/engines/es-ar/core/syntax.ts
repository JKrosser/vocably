/** Exact source-attested constructions used as regression guards; this is not a parser. */
export const documentedVoseoConstructions = Object.freeze([
  { expression: /\bvos\s+no\s+podés\b/giu, pattern: 'pronominal-and-verbal' },
  { expression: /\bvos\s+llegás\b/giu, pattern: 'pronominal-and-verbal' },
  { expression: /\bvos\s+llamás\b/giu, pattern: 'pronominal-and-verbal' },
  { expression: /\bvos\s+cantés\b/giu, pattern: 'voseo-subjunctive' },
  { expression: /\bvos\s+cantes\b/giu, pattern: 'tuteo-subjunctive-with-voseo-pronoun' },
] as const)
