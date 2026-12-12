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

## Project rules
- Storefront data comes only from the Shopify Storefront API via `src/lib/shopify.tsx` (API version 2026-10); never add mock products, because the catalog lives in Shopify.
- Cart state lives in the Zustand store `src/stores/cartStore.ts` and checkout always uses the Storefront API `checkoutUrl` (with `channel=online_store`) opened in a new tab, because manual Shopify URLs break checkout.
- The cart store uses `skipHydration` and is rehydrated in `useCartSync` after mount, so SSR and the first client render match.
- Category filtering ("roupas" vs "calcados") is derived from each product's Shopify product type/title in `getCategoria`; brands come from the Shopify vendor field.
- Account settings offer read-only Storefront diagnostics to signed-in users; publication remains in the Lovable editor because deployed app code cannot deploy itself or inspect hosting settings.
- Serialize newsletter exports through the shared CSV helper so untrusted cells remain literal spreadsheet text.
- Role lookup must be authenticated and scoped to the caller's identity in the database function, so callers cannot probe other accounts.
- Validate managed public Cloud browser settings before production builds in cloud-build-env.ts; fail instead of shipping a broken client, and never substitute server credentials.
