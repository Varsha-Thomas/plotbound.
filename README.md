# Plotbound

A character-first literary experience that encourages readers to explore books through multilingual conversations with fictional characters.

## v0.1.1 — Sarvam text conversation

- Discover *The Adventure of the Speckled Band* by Arthur Conan Doyle (1892) and select Sherlock Holmes or Helen Stoner.
- Start a text conversation through a server-side Sarvam Chat Completions V2 adapter.
- Choose English, Tamil, Tanglish or Hindi; switch between characters and maintain a short conversation context.
- Save the story and character in a browser-local shelf.
- AI replies are distinguishable from the introductory UI copy. The original public-domain collection is linked via Project Gutenberg.
- Voice, authentic quote retrieval, robust spoiler filtering, social challenges and 3D scroll effects are future releases.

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
$body = @{ characterId = "sherlock"; language = "en"; messages = @(@{role = "user"; content = "What makes a good detective?"}) } | ConvertTo-Json -Depth 5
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
- `frontend/public/images`: generated editorial artwork
- `frontend/tests`: functional and browser tests
- `docs/`: roadmap

## Prototype constraints

This is a local hackathon prototype. The chat endpoint does not yet have authentication or distributed rate limiting; do not deploy it publicly with a real key until abuse controls and provider spending limits are in place. Prompts limit spoilers but cannot guarantee that a model will never reveal one. Conversation state is held in the current page, not a database; switching resets it. Do not paste sensitive personal data into the chat.

See [the roadmap](docs/ROADMAP.md).
