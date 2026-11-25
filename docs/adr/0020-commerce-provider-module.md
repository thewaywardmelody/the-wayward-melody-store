# ADR 0020 — Commerce is a swappable provider module

- **Status:** Accepted
- **Date:** 2026-11-25
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M13
- **Related:** [M13](../../roadmap/milestone-13-store-snipcart.md), [ADR 0005](0005-store-timing.md), [shared contract §3.2](../../roadmap/shared-contract.md)

## Context

Snipcart is the shop's provider today and stays in test mode while the V2 rebuild runs. The owner expects to move to a different provider in the near future, and does not want the storefront to be rewritten again when that happens.

Before this decision, provider code was spread across the theme: the loader partial, the preconnect hints in `head.html`, the add-to-cart button's `data-item-*` attributes, the cart and account buttons in the header and footer, and three product scripts that called `window.Snipcart` directly. Any change of provider would mean touching product pages, listing cards, the shell and the scripts.

## Decision

Commerce is a **module with a neutral interface and one folder per provider**:

- `website/data/commerce.toml` selects the active provider (`provider = "snipcart"`) and holds that provider's settings, including the public client key.
- `layouts/_partials/commerce/provider.html` is the only template that resolves the provider. Pages ask for a view — `loader`, `preconnect`, `buy-button`, `cart-button`, `account-button` — and `layouts/_partials/commerce/providers/<name>/` renders it.
- `layouts/_partials/products/product-button.html` describes a product in neutral terms and hands it to the module. It names no provider.
- Rendered buy buttons carry neutral `data-commerce-*` hooks next to the provider's own attributes, so page scripts read and write carts without knowing the provider.
- `assets/js/commerce/index.ts` is the neutral cart facade (`addItemsToCart`, `removeItemsFromCart`, `getCartItemIds`) and holds the provider registry. All provider API access lives in `assets/js/commerce/providers/<name>.ts`.
- The active provider name reaches the browser as `data-commerce-provider` on `<html>`.

Swapping provider = add a provider folder, add an adapter, register it (one line) and change `provider` in the data file. The provider contract is written down in `layouts/_partials/commerce/providers/README.md`.

Snipcart stays active in test mode; the public key, currency (EUR), version (3.7.1) and `on-user-interaction` load strategy are unchanged, only moved into the data file.

## Consequences

### Positive

- One place to read, test and replace the shop integration.
- Product pages, cards, the header, the footer and the bundle script contain no provider markup or API calls.
- A future provider can be developed beside Snipcart and switched by configuration, with Snipcart kept as the rollback.
- Provider settings (key, currency, version, load strategy) are editable without touching a template.

### Negative / costs

- One extra indirection in templates and in the product scripts; a reader must open the provider folder to see the real markup.
- Each new provider must implement five views and one adapter, and must emit the neutral `data-commerce-*` hooks (documented).
- The neutral attributes and the provider attributes duplicate item data in the HTML; the duplication is a few hundred bytes per button.

### Risks

- A provider partial that forgets a neutral hook breaks variant switching or bundles silently; the README lists them and the attributes are visible in the rendered button.
- Two providers active at once is not supported; the data file holds one.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep Snipcart woven through the theme and adapt later | The owner's stated intent is a swap; the cost would be paid twice, with a riskier rewrite on a live shop. |
| Abstract carts behind a generic web-component cart | Would replace Snipcart's checkout and tax handling, which is out of scope and out of the repository. |
| One partial with `if` branches per provider | Grows every template and mixes provider attribute sets; the folder per provider keeps each readable. |
| Generate the JS registry at build time | Hugo cannot emit module imports dynamically without code splitting; a four-line registry is simpler than a build step. |

## Rollback

Set `provider` back to `snipcart` (it is the default when the key is missing) and keep the Snipcart provider folder. Removing the module means restoring the five views inline, which is a mechanical change with no data or URL impact.

## Implementation notes

- Files: `website/data/commerce.toml`, `layouts/_partials/commerce/**`, `layouts/_partials/products/product-button.html`, `layouts/baseof.html`, `layouts/_partials/head.html`, `layouts/_partials/navigation/{header,footer}.html`, `assets/js/commerce/**`, `assets/js/variant-picker.ts`, `assets/js/bundled-products.ts`.
- The pagefind facets on the buy button now read `data-commerce-*`; their values are unchanged, so the index output is unchanged.
- The two webhook workers moved into `assets/js/commerce/providers/snipcart/webhook/` and are built by the provider's `webhooks` view, called once from `home.html`. Only the active provider's webhook is built. Output paths are unchanged (`js/snipcart-to-merchants-webhook.js`, `js/shipping-webhook.js`) so the deployed worker URLs keep working.
- The owner directed on 2026-11-25 that the host build (Cloudflare Pages) produces these bundles, overriding the earlier development-only rule. Hugo builds them into `public/js/` as ES modules exporting `onRequest`; `scripts/build.sh` then writes each bundle to two Functions directories, `website/functions/js/<name>/index.js` and `website/functions/js/<name>.js/index.js`. Cloudflare Pages compiles both and never serves them as static files. A directory index is the route, so the same code answers `/js/shipping-webhook` and `/js/shipping-webhook.js` (and the equivalent pair for the order webhook). The exact shape configured in Snipcart and the print providers is not recorded in this repository, so both are published until the owner confirms one. `public/`, `_gen/` and `website/functions/` are gitignored; no build output is committed.
- The Pages project is rooted at `website/` (owner, 2026-11-25), so its Functions directory is `website/functions/`, not the repository root.
- Consequence: the worker source is public in this repository, but the bundle must still never contain a secret. Tokens belong in Cloudflare environment variables (`eventContext.env`); the `PRIVATE_TOKEN` placeholders in the worker must be replaced with env reads before the worker authenticates.
- `func/get-product-data.html` now also returns `physical` per product, so only real goods are marked `data-item-shippable` (the page's own Physical/Digital label already used that flag; Snipcart previously always received `false`).

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-25
- Notes: Snipcart stays active in test mode; it should be one swappable module so another provider can be dropped in later.
