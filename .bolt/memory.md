# Project memory

## Product intent & audience

- Event marketing/registration site with an Event page (`/event`) showcasing a paid event (31 Oct 2026), plus a Vision Board generator feature.
- Also includes a client dashboard with modular tools ("Certification" and "Build Your Business" modules) backed by a `tools` table.

## Brand personality & voice

- Production-quality, fully-featured, non-cookie-cutter pages; authoritative global design instructions live in `.bolt/prompt`.

## Visual design & UX direction

- Stack: Vite + React (JSX), Tailwind CSS, React hooks, Lucide React icons.
- Event page sections: hero, schedule, bonuses, takeaways, testimonials, pricing, FAQ.
- Reusable thank-you card component kept in code for future toggling.
- User-facing error copy should be friendly and human, never raw server/API errors.

## Decisions, constraints & rationale

- Event page visibility controlled via `showThankYouPage` flag in `src/config/eventConfig.ts` (currently `false`); no automatic date-based switching. `getIndiaToday()` implies India timezone handling.
- User strongly prefers scoped changes; do not alter unrelated pages, content, prices, links, dashboards, DB, edge functions, or migrations.
- Vision board edge function (`generate-vision-board`): uses `gpt-image-2.5-sunburst`, 1536x1024, medium quality, JPEG base64 (`b64_json`) converted to a data URL in `imageUrl`. No `style`/`response_format` params.
- Edge function error policy: log full OpenAI errors server-side; return sanitized codes — 429 → `busy`, else `failed`; 400 with friendly text for empty goals. Frontend maps `busy` to a retry message; download saves `vision-board.jpg`; hint "Usually takes 30–60 seconds".
- Dashboard tool routing: `ModularClientDashboard.tsx` uses an `activeToolRoute` ternary ladder. Vision Board Generator now exists in BOTH modules: original Certification tool (route `/tools/vision-board-generator`, sort 40, unchanged) and a new `byb_vision_board` row in `build_your_business` (route `byb-vision-board`, sort 2, guarded insert, no user access rows). Both branches render the same `VisionBoardGenerator` component (no props).

## Open questions & assumptions

- Unresolved: requested prompt text "Landscape, high resolution" vs applied "High resolution (landscape)" — confirm if correction needed.
- Assumed: Supabase powers database + edge functions.