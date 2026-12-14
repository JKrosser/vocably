# Vocably

**A language-practice app for Spanish speakers learning Italian, English, German or Portuguese, built with Claude Code.**

**Try it:** https://jkrosser.github.io/vocably/ (no sign-up; pick *English* on the first screen)

> Status, stated plainly: this is a **prototype**, tested with **3 people** (me and two testers). It is not a product with users.

![Vocably home screen](docs/img/home.png)

## The problem

Textbooks and most apps teach one neutral register. Real conversations aren't neutral: you text a friend differently from how you write to a landlord. I'm a Rioplatense Spanish speaker, and I wanted a tool that shows how one sentence changes across registers and languages, in a way that makes sense to someone who speaks like me.

## What to try in 60 seconds

1. **4-register translator.** Tap an example sentence. You get it in Italian, English, German and Portuguese, each in four registers: slang, chat, neutral and formal, with a pronunciation hint written for Spanish speakers. This calls Claude live.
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

I started the project with OpenAI Codex and continued it with Claude Code, working in short sessions:

- I described the outcome and the constraints (no key in the browser, everything truthful, small budget), and Claude Code proposed the approach, wrote the code and the tests, and explained each step.
- Recent changes go through pull requests that I review and merge myself.
- Examples from this repo: the GitHub Pages deploy workflow, the Cloudflare Worker proxy in [`worker/`](worker/), the demo mode with recorded fallback, and the interface translation layer (Spanish, English, German, Italian, Portuguese).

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
