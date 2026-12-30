# DebugMate AI

React workspace with server-side Groq analysis and browser-local recent sessions.

## Run locally

1. Run `npm install`.
2. Copy `.env.example` to `.env.local` and set `GROQ_API_KEY`.
3. Run `npm run dev` and open the printed URL.

Optionally set `GROQ_MODEL` to a Groq model supporting strict structured outputs. The key stays on the server. Restart after changing environment variables.

Click **Sample Error** repeatedly to cycle through the three example inputs. Analyze Error sends the current trace, code, context and language to Groq. Successful analyses are saved in localStorage. Avoid submitting sensitive data.

## Build and preview

Run `npm run build`, then `npm run preview`. The preview server also handles analysis. A static-only host requires a separate server implementation of `/api/analyze`.

## Browser checks

With the dev server running on port 5173, run `npx playwright install chromium` and `node check.mjs`. Set `CHROMIUM_PATH` to use an existing Chromium executable. Browser checks use test-only intercepted responses.
