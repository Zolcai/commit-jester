# Commit Jester 🤡

Your diff, but make it witty.

Commit Jester turns a Git diff or a quick change summary into three commit message suggestions. Pick a tone, choose a format, and copy your favorite.

## Features

- **Three suggestions** for every input.
- **Four tones:** witty, professional, chaotic, and plain.
- **Three formats:** Conventional Commits, short, and descriptive.
- **Diff insights:** detects changed files and counts added/deleted lines.
- **One-click copy** and sample diffs to try.
- **Private by design:** generation happens locally in your browser. No API key or backend required.

## Run locally

Requirements: Node.js 18+

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## How it works

The app uses lightweight local heuristics to infer the likely change type from diff contents and file names. It is intentionally self-contained: pasted diffs are not uploaded to a server.

## Tech stack

- Vanilla JavaScript
- Vite
- CSS

## License

MIT