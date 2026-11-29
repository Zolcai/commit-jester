# Commit Jester 🤡

Your diff, but make it witty. Commit Jester turns a Git diff or quick change summary into three AI-generated commit message suggestions.

## Features
- OpenAI-powered suggestions using the Responses API
- Four tones: witty, professional, chaotic, plain
- Three formats: Conventional Commits, short, descriptive
- One-click copy and sample diffs
- API key stays on the server, never in browser code
- Model response storage disabled with `store: false`

## Setup
Requires Node.js 18+ and an OpenAI API key with API access enabled.

```bash
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.
Edit `.env` and set `OPENAI_API_KEY` to your key. Never commit `.env`.

```bash
npm run dev
```

Open the Vite URL shown in the terminal (usually http://localhost:5173). Vite proxies `/api` to the Express server on port 3001.

## Production
```bash
npm run build
NODE_ENV=production npm start
```

Set `OPENAI_API_KEY` as a server-side environment variable on your hosting provider. Static-only hosting such as GitHub Pages cannot run the Express API.

## API
`POST /api/generate` accepts `{ "diff": "...", "tone": "witty", "format": "conventional" }` and returns three messages. Diffs are limited to 30,000 characters and the endpoint has a basic per-IP rate limit.

## Privacy and security
The browser sends the pasted diff to your configured server, which forwards it to the OpenAI API. The server uses `store: false` for responses. Do not paste secrets or credentials into diffs. Keep the API key in `.env` or your host's secret manager, never in frontend code.

## License
MIT