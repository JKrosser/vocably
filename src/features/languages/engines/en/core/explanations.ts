const explanations: Readonly<Record<string, string>> = Object.freeze({
  'EN-ARTICLE-A-AN': 'Use “a” before a consonant sound and “an” before a vowel sound. This check applies only to registered singular count nouns with recorded initial sounds.',
  'EN-ARTICLE-COUNTABILITY': 'In the ordinary sense recorded here, an uncountable noun does not take “a/an”. The noun inventory is limited and some nouns can be countable in other meanings or contexts.',
  'EN-ARTICLE-SINGULAR-COUNT': 'A singular count noun normally needs a determiner. This checker reports only a/an + registered count noun when the number or form conflicts; it does not detect missing determiners in arbitrary sentences.',
  'EN-PRESENT-SIMPLE-AGREEMENT': 'In the present simple, a third-person singular subject takes the registered third-person form; other listed subject persons use the base form. “Be”, “have” and “do” have explicit present forms.',
  'EN-PRESENT-CONTINUOUS-FORM': 'The present continuous is formed with a present form of “be” followed by a present participle (-ing form). This check is limited to the listed verbs and a local subject frame.',
})
export function explainEnglishIssue(code: string): string | undefined { return explanations[code] }
