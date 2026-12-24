# Plotbound

A character-first literary experience. Meet fictional characters, discover the original stories behind them, and eventually interact through multilingual conversation and challenges.

## v0.1 — Visual foundation

The initial release intentionally has no chat, AI, voice, server, or authentication. It introduces one public-domain classic, two character profiles, book discovery, character selection and a browser-local shelf.

### Run locally

Requires Node.js 24 (the version used in CI).

```sh
cd frontend
npm ci
npm run dev
```

Open http://localhost:3000.

### Quality checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

### Structure

- `frontend/src/app`: routes, metadata, and global design system
- `frontend/src/components`: reusable UI primitives
- `frontend/src/features/library`: curated catalog, preference logic, and discovery flow
- `frontend/public/images`: original generated editorial artwork
- `frontend/tests`: functional tests
- `docs/`: version roadmap and decisions

The first story is Arthur Conan Doyle's *The Adventure of the Speckled Band* (1892). Character introductions are original illustrative copy, not quotations from the book. The original collection is linked through Project Gutenberg.

No credentials are needed for v0.1. Never commit API keys or personal user data.

See [the roadmap](docs/ROADMAP.md) for the next versions.
