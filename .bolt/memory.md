# Project memory

## Product intent & audience

- Event marketing/registration site with an Event page (`/event`) showcasing a paid event (date: 31 Oct 2026), plus a Vision Board generator feature.
- Includes homepage, dashboards, database, and Supabase-backed edge functions (e.g. `generate-vision-board`).

## Brand personality & voice

- Production-quality, fully-featured pages; beautiful, non-cookie-cutter designs.
- Authoritative global design instructions live in `.bolt/prompt` (beauty, Tailwind, Lucide React, JSX).

## Visual design & UX direction

- Stack: Vite + React (JSX), Tailwind CSS, React hooks, Lucide React icons.
- Event page sections: hero, schedule, bonuses, "By the End of the Day" takeaways, "Real Wins" testimonials/results, pricing, FAQ.
- A reusable thank-you card component exists and is kept in code for future toggling.
- User-facing error copy should be friendly and human, never raw server/API errors.

## Decisions, constraints & rationale

- Event page visibility is controlled manually via `showThankYouPage` flag in `src/config/eventConfig.ts` (currently `false`); automatic date-based switching was removed so the page never auto-changes.
- `showThankYouPage: false` → full event page; `true` → thank-you card only.
- User strongly prefers scoped changes; do not alter unrelated pages, content, prices, links, dashboards, DB, edge functions, or migrations.
- `src/config/eventConfig.ts` centralizes event settings (date, flags). `getIndiaToday()` helper implies India timezone handling.
- Vision board generation (edge function `generate-vision-board`): DALL·E 3 retired; now uses `gpt-image-2.5-sunburst` at 1536x1024, medium quality, JPEG output. Model returns base64 (`b64_json`), converted to a `data:image/jpeg;base64,...` data URL in the same `imageUrl` field the frontend uses. Unsupported params removed: `style`, `quality: hd`, `response_format`, size 1792x1024.
- Edge function error policy: log full OpenAI errors server-side, but return only sanitized codes — 429 → `{ error: "busy" }`, else 500 `{ error: "failed" }`; empty-goals check returns 400 with friendly `{ error: "Please fill in at least one goal." }`.
- Frontend (`VisionBoardGenerator.tsx`) maps `busy` to a friendly retry message, shows server text for 400s, and a generic friendly message otherwise. Download saves `vision-board.jpg`; loading hint says "Usually takes 30–60 seconds".

## Open questions & assumptions

- Possible deviation to verify: user requested prompt text "Landscape, high resolution" but the applied change reads "High resolution (landscape)" — confirm if a correction is needed.
- Assumed: Supabase powers database + edge functions.