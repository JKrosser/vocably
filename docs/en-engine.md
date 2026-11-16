# English engine: initial bounded release

## Architecture

The `en` language identity owns one shared engine instance. Both `en-US` and `en-GB` resolve to it. `core/` holds the common closed inventory, inflection helpers, local validators, syntax frames, grammar identifiers, and explanations. Each `regional/<locale>/` directory supplies its own variant ID, preferred/alternative spelling and vocabulary pairs, and regional present-participle overrides. Regional choices are surfaced as `style` notes, never grammar errors. No UK/US grammar split is asserted by this implementation.

## Implemented scope

- **Lexicon:** a small, explicit set of count nouns, uncountable nouns, personal pronouns, regular verbs, and present forms for `be`, `have`, and `do`. It is not an exhaustive inventory. Unlisted words receive no linguistic claim.
- **Nominal morphology:** recorded regular plural patterns (`-s`, `-es`, consonant + `y` to `-ies`) and listed lexical plurals (`child/children`, `man/men`, `woman/women`, `person/people`). `pluralizeNoun` returns no result for uncountable and unregistered nouns.
- **Articles:** `a/an` checks only adjacent registered nouns, their recorded countability/number, and the lexical initial sound; `the` is accepted in the same frame. The system does not analyze general noun phrases or missing determiners.
- **Pronouns:** subject/object case and recorded person/number readings. Forms such as `you` and `it` preserve their documented ambiguity.
- **Present simple:** local agreement for a registered subject immediately followed by a registered form. Regular verbs are only those in the inventory; `be`, `have`, and `do` have explicit present forms.
- **Present continuous:** local positive `subject + be + registered present participle` frames, including a missing-`be` finding. It does not validate questions, negation, passive voice, clause boundaries, or arbitrary -ing words.
- **Regional tables:** checked contrasts are `color/colour`, `center/centre`, `favorite/favourite`, `traveling/travelling`, `elevator/lift`, `gasoline/petrol`, and `truck/lorry`. These are preference hints, not claims that the alternative is incorrect. They are not an exhaustive US/UK dictionary. `travel` participle spelling follows the selected variant.
- **Explanations:** returned only for a documented issue code that is present in the submitted text. Automatic correction, learning content, and translation remain unconfigured.

## Validation boundaries

The validator is a deterministic checker for registered words in narrow, adjacent token frames, not a complete English parser. It does not infer from arbitrary suffixes, and an empty issue list does not certify correctness. Countability can vary by sense and context; the listed entry records only the intended ordinary sense for this initial scope. An unregistered form is uncovered rather than accepted as correct.

## Sources and implementation decisions

- British Council, [Count nouns](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/count-nouns): count-noun number patterns and examples of lexical plurals. The engine applies these patterns only to the listed entries.
- Cambridge Dictionary, [Nouns: uncountable and countable](https://dictionary.cambridge.org/us/grammar/british-grammar/nouns-uncountable-and-countable): countability distinctions and their ordinary article behavior. Lexical sense variation is explicitly out of scope.
- Cambridge Dictionary, [The](https://dictionary.cambridge.org/grammar/british-grammar/the): definite article reference; `the` is not checked for definiteness or discourse use here.
- British Council, [Personal pronouns](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/personal-pronouns): subject/object forms and personal-pronoun categories.
- Cambridge Dictionary, [Present simple](https://dictionary.cambridge.org/grammar/british-grammar/present-simple) and [Verb agreement](https://dictionary.cambridge.org/grammar/british-grammar/verb-agreement): third-person singular present agreement and subject/verb agreement.
- British Council, [Present continuous](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-continuous): present forms of `be` plus -ing form. The code checks only inventory-backed positive local frames.
- Cambridge Dictionary, [British and American English](https://dictionary.cambridge.org/uk/grammar/british-grammar/british-and-%2Bamerican-english): regional variation includes vocabulary and spelling. The small paired table is an explicitly limited sample.
- University of Oxford, [Style Guide](https://www.ox.ac.uk/sites/files/oxford/media_wysiwyg/University%20of%20Oxford%20Style%20Guide.pdf): spelling variation and conventions. Ambiguous style families such as `-ise/-ize` are deliberately omitted.

These references inform the documented patterns; the data tables are not claims of exhaustive coverage. Future regional variants should add a locale module with source-backed orthographic and lexical data, only add regional grammar when supported by evidence and a separate testable rule, then add tests for both acceptance and preference boundaries without cloning the shared core.
