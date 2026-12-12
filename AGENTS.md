<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Every free-text input validates with `checkMessage` from `src/lib/safety.ts` before use. Why: one place enforces the no-contact-details rule.
- Timer, step-away and room-phase rules live as pure functions in `src/lib/sprint.ts`, tested in `src/test/`. Why: session rules stay testable without rendering.
- Demo people, rooms, circles and copy live in `src/lib/content.ts`. Why: swapping simulated data for real data touches one file.
- Per-visitor progress goes through `useProgress` (`src/hooks/use-progress.tsx`), which reads device storage only after hydration. Why: avoids hydration mismatches and keeps storage swappable.
- An active session replaces the dashboard in `src/routes/index.tsx` instead of living inside a tab. Why: switching tabs must not drop a running timer.
- Feature components live in `src/components/coibaadah/`. Why: keeps shadcn primitives in `src/components/ui` untouched.
- Prayer-time maths and the Aladhan call live in `src/lib/prayer.ts`; components read them only through `usePrayerCountdown`. Why: one cached request per location, and the countdown rules stay testable.
- Room preference is session state only, never written by `useProgress`. Why: the owner wants it chosen fresh before every session.
