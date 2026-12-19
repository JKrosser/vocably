# Vocably

**A language-practice app for Spanish speakers learning Italian, English, German, Portuguese or French, built with Claude Code.**

**Try it:** https://jkrosser.github.io/vocably/ (no sign-up; pick *English* on the first screen). This page, interactive and inside the app: https://jkrosser.github.io/vocably/#about

> Status, stated plainly: this is a **prototype**, tested by **5 testers** besides me. It is not a product with users.

![Vocably home screen](docs/img/home.png)

## The problem

I travel a lot, and I kept running into the same situation: I'd use a translator and get something that was either unreliable or not what a native speaker would actually say. Knowing the right words isn't enough if the tone is wrong.

## How it grew

1. **Chats.** I set up AI chats where I'd send one sentence and get natural translations back in several languages. Then I realised I needed more than one version: a formal one, a more casual one, one I could paste straight into a chat. That became a single chat with fixed instructions that returned, for each of 4 languages, one version per register.
2. **A simple web page.** Copying instructions into a chat was clumsy, so I turned it into a basic HTML page, with Claude helping me make it look good. That's the first thing I built.
3. **Vocabulary.** I speak 5 languages, and in my experience vocabulary is what moves you forward fastest. So I added the Words section: new words with their definitions.
4. **Pronunciation.** Reading a word isn't the same as hearing it, so I added a phonetic spelling for Spanish speakers and then a button to hear it read aloud in that language.
5. **Courses.** To go deeper, I added courses with the basic rules of each language.
6. **Mini-games and Adventure.** To practise every day, I added mini-games, which grew into an Adventure for each language that goes from A1 to B2, the highest level the app covers today.

The next step is grounding more of the content in grammar references and study books.

## What to try in 60 seconds

1. **4-register translator.** Tap an example sentence. You get it in Italian, English, German, Portuguese and French, each in four registers: slang, chat, neutral and formal, with a pronunciation hint written for Spanish speakers. This calls Claude live.
2. **Adventure.** A map with levels and bosses to practice vocabulary.
3. **Level test.** Up to 20 questions to place you between A1 and B2.

Also in the menu: courses, words, verb tenses and a corrector.

<img src="docs/img/translator-mobile.png" alt="Translator on a phone" width="320">

## Product decisions I made

- **Fixed the access problem before adding features.** My first testers opened the shared link and got "Page not found". The cause was that the hosted version was private, not a bug in the app. I moved the demo to a public GitHub Pages site that redeploys on every merge.
- **Live AI without exposing my API key.** Visitors don't need an account or a key. Requests go through a small Cloudflare Worker that holds the key, only accepts requests from this site, uses a fast low-cost model (Claude Haiku), and limits requests per visitor and in total per minute.
- **Honest fallback.** If Claude can't answer (rate limit, outage, budget used up), the example sentences show a real Claude answer recorded for the demo, labelled as recorded.
- **Cut scope for the demo.** The home screen points to the three parts that work best. Parts that are still rough, like Adventure and a few untranslated labels, are left as they are instead of being polished for the demo.

## How I built it with Claude Code

I started the project with OpenAI Codex and continued it with Claude Code. The split of work:

- **Me:** concrete instructions, the approach and the product decisions, a small part of the code, and testing every change.
- **Claude:** the heavy code, everything behind the interface (data, language engines, the API proxy, the deploy), and development advice on things I didn't know.
- Recent changes go through pull requests that I review and merge myself. Examples from this repo: the GitHub Pages deploy workflow, the Cloudflare Worker proxy in [`worker/`](worker/), the demo mode with recorded fallback, and the interface translation layer (Spanish, English, German, Italian, Portuguese, French).

## Tech, briefly

- React 19, TypeScript, Vite. Android build with Capacitor.
- 151 automated tests (`npm test`), lint with oxlint, deploy with GitHub Actions to GitHub Pages.
- Rule-based language engines per language (Rioplatense Spanish, English US/UK, German, Italian, Brazilian Portuguese) with a documented, deliberately small scope. Details in [docs/architecture.md](docs/architecture.md) (Spanish).
- Claude is used for the translator and for reviewing answers; everything else runs in the browser.

## Run it locally

```bash
npm ci
npm run dev    # http://localhost:5173
npm test
```

Without `VITE_CLAUDE_PROXY` set, the app runs without live AI.

## What I'd do next

Test with more learners outside my circle, measure whether the register view helps people choose the right phrasing, and then decide which language to build out first instead of growing all five at once.
