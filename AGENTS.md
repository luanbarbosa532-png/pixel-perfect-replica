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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## CyberLab architecture
- Simulation logic lives in `src/lib/cyberlab/engine.ts` as pure functions; terminal and SOC panel both call `execute()` so they share one state. Why: consistency and testability.
- Mission content is data in `missions.ts`; progression/unlock rules in `progress.ts` (localStorage demo layer, swap for Lovable Cloud later). Why: add missions without touching UI.
- Recharts: pass literal oklch colors (SVG attrs ignore CSS vars) and never wrap `<Line>` in fragments/arrays. Why: lines silently don't render.
- Keep command history separate from terminal display, with a fallback for older saved attempts. Why: clearing the screen must not erase audit records, action counts, or restart history.
- Derive SOC telemetry through overview.ts from saved simulation samples; never fabricate monitoring values. Why: filters and charts must reflect the same mission state.
- Evidence associations use execute("link <id>") and optional linkedEvidence for legacy saves. Why: UI and terminal share persistent investigation records without changing existing grading weights.
- CodeStudy validates structured Python answers without executing code. Why: learning stays controlled and inert.
- Campaign presentation metadata lives in campaignMeta.ts; discovery and competency displays derive from passed attempts, while unlocks remain in progress.ts. Why: narrative never becomes a second progression store.
- Hypotheses use execute("note <text>") from both UI and terminal and remain optional in legacy saves. Why: audit history and reports share the same inert simulation state.
- OperationBoard renders visible mission entities and saved samples, and actions call execute(). Why: themed investigations must not reveal hidden findings or fabricate telemetry.
- ShiftBriefing is shared by home and SOC and prioritizes saved active investigations. Why: both entry points lead back to the same operational state.
