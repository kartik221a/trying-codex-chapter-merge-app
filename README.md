# KDP Formatter AI Desktop

Offline-first desktop app for merging and formatting AI-generated chapter DOCX files into a KDP-ready manuscript.

## Tech stack

- **Desktop shell:** Electron
- **Frontend:** Next.js 15 App Router + TypeScript + Tailwind + Zustand
- **Authentication:** Firebase Auth (Google + email/password)
- **AI fallback:** OpenRouter API with **Gemma 3 4B** (`google/gemma-3-4b-it`)
- **Local processing:** Python (`python-docx`) invoked locally from Electron
- **Local persistence:** `electron-store`

## Features implemented

- Dashboard with project creation entry point
- Upload screen with drag/drop DOCX ingest (up to 50) and drag reorder
- Formatting panel with typography, page setup, separators, and header/footer toggles
- Processing screen with live progress events from Python engine
- Result screen with one-click open output
- Firebase login panel + full offline mode
- Rule-based structure detection + AI fallback (confidence-gated)
- Local DOCX export with KDP page dimensions and mirrored margins

## Environment setup

Create `.env.local` for web renderer:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

Set `OPENROUTER_API_KEY` in desktop process environment for fallback classification:

```bash
OPENROUTER_API_KEY=...
```

Optional local Python override in development:

```bash
PYTHON_BIN=python3
```

## Development

```bash
npm install
npm run dev
```

## Build desktop installer (Windows)

```bash
npm run package:win
```

## Bundle Python runtime for zero-Python end users

Use PowerShell script:

```powershell
./scripts/build-python-runtime.ps1
```

The release should include `resources/python/kdp-processor.exe`; the Electron main process automatically uses it when packaged.

## Notes for future SaaS conversion

- Add optional cloud backup/sync via Firebase Firestore.
- Move processor execution to queue workers while preserving local-first defaults.
- Keep JSON contract stable between UI and processor to support dual local/cloud runtimes.
