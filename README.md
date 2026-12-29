<div align="center">

# 📖 Plotbound

### Some stories are meant to be lived.

**Talk to characters from classic novels. Read the real page to unlock more.**

### 🔗 [Try it live](https://plotbound-teal.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-3D-000000?logo=threedotjs&logoColor=white)
![Sarvam AI](https://img.shields.io/badge/Sarvam_AI-105B_Chat-6c5ce7)
![License](https://img.shields.io/badge/License-MIT-green)

<img src="docs/screenshots/home.png" alt="Plotbound home page with a 3D book" width="760">

</div>

## 📑 Contents

[The problem](#-the-problem) · [What it does](#-what-it-does) · [Try it](#%EF%B8%8F-try-it-in-60-seconds) · [Sarvam](#-how-sarvam-powers-it) · [Architecture](#-architecture) · [Tech stack](#-tech-stack) · [Project structure](#-project-structure) · [Quick start](#-quick-start) · [Tests](#-tests) · [Limitations](#-limitations) · [License](#-license)

## 📚 The problem

Many people mean to read more but find a classic hard to start: old language, many names and no reason yet to care. Plotbound starts with a person instead of a page. Once you are curious about them, it hands you the moment in the book.

## ✨ What it does

Plotbound lets you get to know a classic's characters before you read the book. You ask them what you like, they answer as themselves, and when you want more, the novel is how you get it.

**A conversation, not a summary.** Ask Elizabeth why first impressions fooled her, or push Heathcliff on what he is angry about. Characters respond to what you said, share how they feel and do not just quote the book back at you.

**In the language you think in.** English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia or Tanglish, so old English is not the first wall you hit.

**Reading moves the story forward.** When a conversation reaches its limit, you are handed a real passage from the novel. Read it and the character will talk about what comes later.

**Hear them, and talk back.** Press Listen to hear a reply in the character's voice, or speak your message with the microphone and check the words before sending.

**Chats stay with you.** Conversations are saved in your browser, so you can pick up where you left off.

**The whole book, when you want it.** Fifteen public-domain books can be read inside the app, page by page, and it remembers your place.

**Curiosity without the ending given away.** Characters are instructed to speak only from the point in the story you have reached.

The pilot covers *Pride and Prejudice*, *Wuthering Heights*, *Dracula*, *Jane Eyre*, *Little Women*, *The Adventures of Sherlock Holmes* and *The Picture of Dorian Gray*, with fourteen characters, to test one question: can a conversation make someone want to open the book?

## ⏱️ Try it in 60 seconds

Open https://plotbound-teal.vercel.app/chat/heathcliff:

1. Ask `Why are you so angry, Heathcliff?`
2. Keep chatting until he hands you a page from the novel, then read it.
3. Ask what he means to do about Hindley.
4. Pick another language from the menu and ask again.

## 🧠 How Sarvam powers it

Every reply comes from Sarvam's `sarvam-105b-conversations` model. For each message, the server combines the character's voice, the reader's chosen language and the point reached in the story, then adds the recent conversation. The character is therefore written by our instructions and spoken by Sarvam, and the API key never reaches the browser.

Listen uses Sarvam's Bulbul v3 (text to speech), with a different voice for each character. The microphone uses Saaras v4 (speech to text).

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
  UI -->|reply text or recording| V["/api/speak and /api/listen (server)"]
  V --> B2[Sarvam Bulbul and Saaras]
  L --> P[Persona and spoiler rules]
  P --> S[Sarvam Chat Completions V2]
  S -->|reply| UI
  UI --- B[(Browser storage: shelf, reading progress and chats)]
```

The API key stays on the server. Passages are stored word for word in the code and are never AI-generated.

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| App | Next.js (App Router), React, TypeScript |
| AI | Sarvam AI `sarvam-105b-conversations`, `bulbul:v3`, `saaras:v4` |
| 3D and motion | three.js, React Three Fiber, GSAP, CSS |
| Testing | Node test runner, Playwright |
| CI | GitHub Actions |

## 🗂️ Project structure

```text
frontend/
  src/app/               pages, styles, API routes
  src/features/library/  books, characters, shelf
  src/features/chat/     personas, Sarvam adapter, limits, progress
  src/features/voice/    speech handlers and microphone
  src/features/reader/   full-book reader
  public/books/          book texts as JSON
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

`SARVAM_DAILY_LIMIT` (optional) sets the most chat requests per day; the default is 150. `SARVAM_VOICE_DAILY_LIMIT` (optional) does the same for Listen and the microphone; the default is 100.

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
- Replies in the eight newly added languages have not been checked by a speaker of each.
- Listen reads the first 700 characters of a reply, and recordings stop at 25 seconds.
- The newer five books reuse the two 3D settings. See the [roadmap](docs/ROADMAP.md).

## 📄 License

Code: [MIT](LICENSE). The books are public-domain works. Some transcriptions come from editions with their own terms: Planet eBook (CC BY-NC 3.0 US) for *Pride and Prejudice*, *Jane Eyre*, *Emma* and *Tom Sawyer*, and James Gifford's McPherson Library edition (CC BY-NC-SA 3.0) for *Dorian Gray*. Each reader page names its source. The app is non-commercial.
