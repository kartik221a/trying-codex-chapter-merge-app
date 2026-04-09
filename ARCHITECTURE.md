# Architecture

## Modules

1. `src/` (Next.js frontend)
   - App Router screens and shared Zustand state
   - Firebase auth adapters
2. `electron/` (desktop integration)
   - Process lifecycle
   - IPC bridge to Python processing engine
   - Local preference storage via `electron-store`
3. `python/` (local processing engine)
   - DOCX merge and normalization pipeline
   - Rule-based heading/subheading detector
   - OpenRouter Gemma 3 4B fallback for uncertain classification
4. `scripts/`
   - Python runtime packaging for Windows distribution

## Offline-first flow

- Core formatting and export run in local Python process.
- AI fallback is optional and triggered only when heuristic detection confidence is low.
- If OpenRouter fails, the engine continues in rules-only mode.
- Firebase authentication is optional; anonymous/offline access remains available.

## SaaS scalability strategy

- Replace IPC processor invocation with queue-backed worker API while preserving local worker as default.
- Add Firestore synchronization for project metadata and team collaboration.
- Keep processing contract stable using JSON payload schema between frontend and engine.
