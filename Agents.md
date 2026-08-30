# Frontend Agents

This document provides a deeper, file-grounded overview of the frontend "agents": pages, UI components, helpers, and how they interact with the backend.

## Overview
- Framework: Next.js (app router, React 18)
- Styling: Tailwind CSS
- Build: `package.json` scripts (`dev`, `build`, `start`)
- Entry/layout: `app/layout.tsx` and `components/layout/AppShell`

## Primary Pages / Routes
- `/chat` — implemented by `app/chat/page.tsx` (renders `ChatThread`)
- `/upload` — implemented by `app/upload/page.tsx` (renders `DocumentUpload` component)
- `/question/[id]` — server component that fetches a trace and renders a client wrapper (`components/dashboard/QuestionDetailClient`)
- `/dashboard`, `/login`, `/signup` — implemented under `app/*` pages

## UI Agents (components) and responsibilities
- Auth: `components/auth/*` + `lib/auth-context.tsx`
  - `AuthModal.tsx`, `LoginForm.tsx`, `SignUpForm.tsx` manage sign-in/up flows and local session UI.
- Chat: `components/chat/*`
  - `ChatThread` orchestrates message stream, `ChatMessage` renders messages, `CitationCard` shows document citations, `AbstainedNotice` surfaces abstentions.
- Documents / Upload: `components/documents/*`
  - `DocumentUpload` handles file selection, upload POSTs, and client-side status UX.
- Dashboard / Question detail: `components/dashboard/*`
  - Listing queries, showing detailed trace UI (`QuestionDetailClient`), and evaluation controls.
- Layout & Theme: `components/layout/*`, `components/theme-provider.tsx`, `components/theme-toggle.tsx`
  - AppShell provides global chrome; ThemeProvider handles system / user theme toggling.

## Client-side libs & integrations
- Supabase client: `lib/supabase.ts` — used for auth and (optionally) client-side persistence.
- API client: code in `lib/api/*` and direct `fetch` calls in pages (e.g., `app/question/[id]/page.tsx` calls `${API_URL}/dev/queries/...`).
- State: lightweight state via `zustand` and React state in components.

## Env & Runtime
- Public env keys used by the UI: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (see `lib/supabase.ts` and `app/question/[id]/page.tsx`).
- The UI expects a backend at `NEXT_PUBLIC_API_URL` (default fallback used in code).

## Data flow summary
- User actions (chat question, upload) → frontend components call backend API routes (`/rag`, `/upload`, `/auth`)
- Backend returns streaming SSE for chat or standard JSON; frontend assembles messages and displays citations and dev traces where provided.

## Key files to inspect
- [app/layout.tsx](app/layout.tsx#L1) — global layout and providers
- [app/chat/page.tsx](app/chat/page.tsx#L1) — chat entry
- [components/auth/AuthModal.tsx](components/auth/AuthModal.tsx#L1) — auth UI
- [lib/supabase.ts](lib/supabase.ts#L1) — supabase client config

## Recommendations / Next steps
- Add brief usage notes for each top-level component (short README or comments).
- Consider a small diagram (Mermaid) showing API flow: UI → API → RAG → VectorStore.


