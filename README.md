# Plotbound

**Some stories are meant to be lived.** Talk to characters from classic novels, then read the real page to unlock more of the conversation.

![Home page](docs/screenshots/home.png)
![Chat with a passage from the book](docs/screenshots/chat.png)

*Screenshots use a sample reply.*

## Features

- *Pride and Prejudice* (Elizabeth Bennet, Mr. Darcy) and *Wuthering Heights* (Catherine Earnshaw, Heathcliff). 15 more titles are listed as "coming soon".
- Chat in English, Tamil, Tanglish or Hindi, powered by Sarvam AI (`sarvam-105b-conversations`).
- Read-to-unlock: 4 messages, then a marked page opens 8 more and a later part of the story.
- Genre filter, a shelf saved in your browser, a 3D book you can spin and a 3D setting for each novel.
- Spoiler limits set by prompt, and caps on requests to protect API credits.

## Tech stack

Next.js, React, TypeScript, three.js with React Three Fiber, GSAP, Node test runner and Playwright.

## Run it

You need Node.js 24 and a key from the [Sarvam dashboard](https://dashboard.sarvam.ai/).

```sh
git clone https://github.com/Varsha-Thomas/plotbound..git plotbound
cd plotbound/frontend
npm ci
cp .env.example .env.local     # Windows: copy .env.example .env.local
```

Add your key to `.env.local` after `SARVAM_API_KEY=`, then:

```sh
npm run dev
```

Open http://localhost:3000, pick a book and a character, and send a message. Never commit `.env.local`.

`SARVAM_DAILY_LIMIT` (optional) sets the most chat requests per day; the default is 150.

## Test it

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The tests mock Sarvam, so they cost nothing and do not prove the live connection works.

## Structure

- `frontend/src/app`: pages, styles and the chat API route
- `frontend/src/features/library`: books, characters and shelf
- `frontend/src/features/chat`: personas, Sarvam adapter, limits and reading progress
- `frontend/src/features/world`: 3D scenes and the passage book
- `frontend/tests`: unit and browser tests
- `docs`: [roadmap](docs/ROADMAP.md) and screenshots

## Limitations

- A hackathon prototype: no accounts or authentication. The rate limit is in memory and for one server, so don't deploy publicly without provider spending limits.
- Prompts limit spoilers but cannot guarantee it. AI dialogue can be wrong.
- Reading progress is stored in the browser and works on trust.
- Voice is not built yet.

## Licence

The code is under the [MIT licence](LICENSE). The novels quoted are in the public domain; see [Project Gutenberg](https://www.gutenberg.org/).
