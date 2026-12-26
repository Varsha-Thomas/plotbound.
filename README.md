# Plotbound

A character-first literary experience that encourages readers to explore books through multilingual conversations with fictional characters.

## v0.3.0 — Two worlds, four characters

- *Pride and Prejudice* (Elizabeth Bennet, Mr. Darcy) and *Wuthering Heights* (Catherine Earnshaw, Heathcliff).
- Light, rounded design with tilting cards, one-tap replies and a "who is who" panel; scroll-driven camera, 3D book covers and a procedural 3D world for each novel (no downloaded models).
- Chat through the server-side Sarvam Chat Completions V2 adapter, in English, Tamil, Tanglish or Hindi.
- Switch between the two characters of a book without a page reload; each keeps its own conversation until you leave the chat.
- After your first reply the character offers a page: a short passage stored word for word (never AI-generated), with a link to the full novel.
- Books and a chosen character are saved on a browser-local shelf.
- Reduced-motion preference stops the animation; a gradient shows where WebGL is unavailable.
- Voice, reasoning challenges and stronger spoiler filtering are not built yet.

## Local setup

Use Node.js 24 (the version used in CI). From the repository root:

```sh
cd frontend
npm ci
```

Create `frontend/.env.local` using `.env.example`. Put your real subscription key from the [Sarvam dashboard](https://dashboard.sarvam.ai/) into the file:

```dotenv
SARVAM_API_KEY=replace_with_your_own_key
```

Never commit the actual key. The server alone reads it. Restart the development server after changing the environment file.

```sh
npm run dev
```

Open http://localhost:3000, choose a character, select **Start conversation**, and send a message. Select Tamil, Tanglish or Hindi to try a different language.

### Live API check

After the server is running, send a request using PowerShell:

```powershell
$body = @{ characterId = "elizabeth"; language = "en"; messages = @(@{role = "user"; content = "What did you think of the ball?"}) } | ConvertTo-Json -Depth 5
Invoke-RestMethod -Uri "http://localhost:3000/api/chat" -Method Post -ContentType "application/json" -Body $body
```

A successful call returns a non-empty reply with `provider: "Sarvam AI"`. No mock fallback is used in the app. If a missing-key or invalid-key error appears, check your configuration and restart.

The model is `sarvam-105b-conversations` on [Sarvam Chat Completions V2](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2). The provider uses `api-subscription-key` authentication. Requests are bounded to a short conversation window and the API key is never sent to browser code.

### Quality checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Unit tests inject a mocked HTTP response into the server adapter; browser tests mock the local API so CI does not incur usage fees. They do not establish live Sarvam connectivity. The live API check above is required before claiming that the hackathon Started stage works.

This release requires a Node.js server (not a static host). To run the production build, use `npm run build` then `npm start`.

## Structure

- `frontend/src/app`: routes, global design system and server API
- `frontend/src/components`: reusable UI
- `frontend/src/features/library`: catalog, preferences and discovery
- `frontend/src/features/chat`: contracts, personas, provider adapter, handler, conversation UI
- `frontend/src/features/world`: 3D scenes, portraits and the passage book
- `frontend/tests`: functional and browser tests
- `docs/`: roadmap

## Prototype constraints

This is a local hackathon prototype. The chat endpoint does not yet have authentication or distributed rate limiting; do not deploy it publicly with a real key until abuse controls and provider spending limits are in place. Prompts limit spoilers but cannot guarantee that a model will never reveal one. Conversation state is held in the current page, not a database; leaving or reloading the chat clears it. Passage punctuation can differ between editions. Do not paste sensitive personal data into the chat.

See [the roadmap](docs/ROADMAP.md).
