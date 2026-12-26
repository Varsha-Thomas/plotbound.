<div align="center">

# 📖 Plotbound

### Some stories are meant to be lived.

**Talk to characters from classic novels. Read the real page to unlock more.**

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-3D-000000?logo=threedotjs&logoColor=white)
![Sarvam AI](https://img.shields.io/badge/Sarvam_AI-105B_Chat-6c5ce7)
![License](https://img.shields.io/badge/License-MIT-green)

<img src="docs/screenshots/home.png" alt="Plotbound home page with a 3D book" width="760">

</div>

## 📑 Contents

[The problem](#-the-problem) · [What it does](#-what-it-does) · [Architecture](#-architecture) · [Tech stack](#-tech-stack) · [Project structure](#-project-structure) · [Quick start](#-quick-start) · [Tests](#-tests) · [Limitations](#-limitations) · [License](#-license)

## 📚 The problem

Many people mean to read more but find a classic hard to start: old language, many names and no reason yet to care. Plotbound starts with a person instead of a page. Once you are curious about them, it hands you the moment in the book.

## ✨ What it does

- **Meet four characters:** Elizabeth Bennet and Mr. Darcy (*Pride and Prejudice*), Catherine Earnshaw and Heathcliff (*Wuthering Heights*).
- **Chat your way:** English, Tamil, Tanglish or Hindi.
- **Read to unlock:** 4 messages, then a marked page opens 8 more and a later part of the story.
- **No early spoilers, by design:** each character is told to know only the story so far.
- **Explore:** genre filter, saved shelf, a 3D book you can spin and a 3D setting for each novel. 15 more titles are listed as coming soon.

<div align="center">
<img src="docs/screenshots/chat.png" alt="Chat with a passage from the book" width="760">

*Screenshots use a sample reply.*
</div>

## 🏗️ Architecture

```mermaid
flowchart LR
  R[Reader] --> UI[Next.js chat UI]
  UI -->|character, language, recent messages| API["/api/chat (server)"]
  API --> L[Request limits]
  L --> P[Persona and spoiler rules]
  P --> S[Sarvam Chat Completions V2]
  S -->|reply| UI
  UI --- B[(Browser storage: shelf and reading progress)]
```

The API key stays on the server. Passages are stored word for word in the code and are never AI-generated.

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| App | Next.js (App Router), React, TypeScript |
| AI | Sarvam AI `sarvam-105b-conversations` |
| 3D and motion | three.js, React Three Fiber, GSAP, CSS |
| Testing | Node test runner, Playwright |
| CI | GitHub Actions |

## 🗂️ Project structure

```text
frontend/
  src/app/               pages, styles, chat API route
  src/features/library/  books, characters, shelf
  src/features/chat/     personas, Sarvam adapter, limits, progress
  src/features/world/    3D scenes and passage book
  tests/                 unit and browser tests
docs/                    roadmap and screenshots
```

## 🚀 Quick start

You need Node.js 24 and a key from the [Sarvam dashboard](https://dashboard.sarvam.ai/).

```sh
git clone https://github.com/Varsha-Thomas/plotbound..git plotbound
cd plotbound/frontend
npm ci
cp .env.example .env.local     # Windows: copy .env.example .env.local
```

Add your key to `.env.local` after `SARVAM_API_KEY=`, then run `npm run dev` and open http://localhost:3000. Never commit `.env.local`.

`SARVAM_DAILY_LIMIT` (optional) sets the most chat requests per day; the default is 150.

## 🧪 Tests

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The tests mock Sarvam, so they cost nothing and do not prove the live connection works.

## ⚠️ Limitations

- A hackathon prototype with no accounts. The rate limit is in memory, for one server.
- Prompts limit spoilers but cannot guarantee it, and AI dialogue can be wrong.
- Reading progress is stored in the browser and works on trust.
- Voice is not built yet; see the [roadmap](docs/ROADMAP.md).

## 📄 License

Code: [MIT](LICENSE). The quoted novels are in the public domain; see [Project Gutenberg](https://www.gutenberg.org/).
