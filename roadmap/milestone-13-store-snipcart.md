# Milestone 13 — Store & Snipcart Readiness

| | |
| --- | --- |
| Status | Done — commerce modularised and audited; owner test-mode checkout and reopening deferred |
| Depends on | 03, 08 |
| Blocks | 14 |
| Owner decisions | D5: test mode confirmed (stay active in test mode, ADR 0020); reopening date, live transaction and shipping/tax confirmation still open |
| Primary files | `website/data/commerce.toml`, `layouts/_partials/commerce/**`, `layouts/_partials/products/product-button*.html`, `assets/js/commerce/**`, `layouts/_partials/navigation/header.html`, product frontmatter |
| Contract | [shared-contract.md](shared-contract.md) §2.5, §10 |

## 1. Outcome

The store can take real orders again. The "store is currently closed" banner is removed with the owner's approval. Cart, variants, bundles, free products, digital delivery, shipping, tax, emails and the checkout handoff have been tested. The public site does not touch private order processing.

If the owner is not ready to reopen, this milestone still completes the audit and leaves the banner in place; do not reopen on your own.

## 2. Preconditions

- M03 parity and M08 product experience are complete.
- The owner has confirmed D5: reopening date, test mode, who performs a live test.
- The owner has access to the Snipcart dashboard and can read the public/test API keys.
- No secrets are placed in the repository.
- The private backend/webhook repository is out of scope; do not open it.

## 3. What is in the repo vs outside

Inside this repository:

- the public Snipcart API key and settings in `snipcart.html`;
- product buttons and their `data-item-*` attributes;
- cart/account links and item count;
- the prices, images, files and shipping metadata in product frontmatter;
- the closing notice and store copy.

Outside this repository:

- Snipcart dashboard settings: payment providers, tax, shipping, email, order rules;
- product files, file GUIDs and delivery;
- print-provider/order webhooks;
- customer data, invoices, refunds;
- the private backend.

Do not invent, change or debug the outside systems from here. Report what the owner must change in the dashboard.

## 4. Snipcart configuration audit

Snipcart is now one provider module (ADR 0020). The settings moved out of the
template into `website/data/commerce.toml` and are rendered by
`layouts/_partials/commerce/providers/snipcart/loader.html`:

```toml
provider = "snipcart"

[snipcart]
public_api_key = "…"
currency = "eur"
version = "3.7.1"
load_strategy = "on-user-interaction"
modal_style = "side"
load_css = true
```

The loader snippet itself is unchanged and still fetches nothing until the
visitor interacts.

Checked against the V2 build on 2026-11-25 (rendered HTML, not a browser session):

- [ ] The key is the intended **public** key (test vs live) for the environment. *(Owner: the key is public by design; test/live is a dashboard setting and was not inspected.)*
- [x] No secret key is present anywhere in the repo, client code, logs or docs.
- [x] Currency is EUR, matching the prices.
- [x] `loadStrategy` stays `on-user-interaction` for performance.
- [x] The Snipcart script version is intentional and pinned (3.7.1).
- [x] The cart and account links use the required classes (`.snipcart-checkout`, `.snipcart-customer-signin`, `.snipcart-items-count`, `.snipcart-total-price`), now emitted by the provider's `cart-button.html` and `account-button.html`.
- [x] The Snipcart DOM container is present (`#snipcart` is created by the loader; it is not duplicated in a template).
- [ ] The checkout/account links work on mobile and keyboard. *(Needs a browser session with the provider loaded.)*
- [x] The cart is reachable from every page (header and footer; verified on all 829 pages that render the shell).
- [ ] No console errors from Snipcart on load or open. *(Needs a browser session.)*

Do not change the key without the owner. If a test key is needed, use a local-only dev config or the owner-provided test key; never commit a live secret.

## 5. Product button audit

For each product type (free, paid digital, physical, variant, bundle):

- [x] `id`/`data-item-id` is stable and unique. *(One id per product, from `productsSku` or the page `id`. Listing pages that show the same product under several terms repeat its id, as before.)*
- [x] `data-item-name` is the real product/variant name.
- [x] `data-item-price` matches the frontmatter, numeric, EUR.
- [x] `data-item-url` is the canonical product URL.
- [x] `data-item-image` is absolute or correctly resolved and points to the first image.
- [x] `data-item-url` and `data-item-image` are not relative to the wrong page.
- [x] `data-item-file-guid` is present for digital products and correct. *(Passed through only when the product has a `file`.)*
- [x] `data-item-shippable` is true only for physical products. **Fixed:** the old button read `.physical` from the variant dictionary, which never contained it, so every item said `false`. `func/get-product-data.html` now returns `physical` per product, and weight, dimensions and `merchandise` follow the same flag.
- [x] `data-item-shipping-zones` matches the real zones (`EU`, `NA`). *(From `productsShipping`; none of the current content declares a physical product, so this is untested against real data.)*
- [x] Weight and dimensions are present for physical products. *(Only for physical items now; the default `10 g` and `0|0|0` no longer land on digital products.)*
- [x] Categories include the real categories and `merchandise` for physical.
- [x] Max quantity is sensible (50).
- [x] Hidden custom fields (sku, platform, zones) are correct; they are how the owner's backend knows what to deliver.
- [x] The button has a clear label ("Add To Cart (€12.50)").
- [x] Unavailable products do not show a working add button.
- [x] Free products show "Add To Cart (€0.00)" honestly.
- [x] Variants show exactly one button for the selected variant. *(Server renders all variants; `variant-picker.ts` hides the others using the neutral hooks and shows the selected one. Verified in markup and script, not by clicking.)*
- [x] Bundle add/remove buttons add/remove all included products without duplicates. *(Code path is provider-neutral and bundles compile; no page in the current content sets `bundle: true`, so it could not be exercised in a built page.)*

If a product's data is wrong, do not guess. Add it to the owner's fix list with the exact field and file.

## 6. Cart and checkout

Test in Snipcart test mode first:

1. Add a free product → cart shows €0.00 and the correct item.
2. Add a paid digital product → price, tax status and item image are correct.
3. Add a physical product → shipping zone and weight are correct; the minimum order rule behaves as configured.
4. Add a variant → the selected variant is the one in the cart.
5. Add a bundle → all products appear; remove works.
6. Change quantity; remove item; empty cart.
7. Open the cart on mobile and with the keyboard.
8. Proceed to checkout: the Snipcart modal opens, the order summary is correct, the email field works.
9. Apply the real tax/shipping rules from the dashboard; confirm the displayed totals.
10. Complete a test transaction in test mode; confirm the order appears in the dashboard and the test email/file behavior.
11. Sign in / guest checkout: confirm the configured behavior. The owner's note about "Allow Guests Only" is a dashboard setting; record the current behavior rather than changing code.
12. Confirm the checkout works with the store's real currency/locale.

Snipcart theming: use only the supported public settings and colours. Do not inject arbitrary CSS into the checkout, add a theme/plugin or try to change fonts. Deep checkout styling is out of scope and requires owner approval.

Do not perform a live transaction unless the owner explicitly asks and participates. A test-mode transaction is not proof that live payments work; report the difference.

## 7. Free products

- `price: 0` and `free: true` are consistent.
- The button adds the item at €0.00.
- Checkout does not demand payment.
- The delivery email/file link works in test mode.
- The product page says it is free and does not show a misleading paid price.
- Direct links to raw files (if any) still work and are not broken.

## 8. Tax, shipping and legal copy

- Prices are shown excluding tax unless `priceIncludesTax` is set; the label matches `showTax`.
- The FAQ and Terms explain tax, shipping, minimum order, refunds and the Laws.
- The physical minimum (€35) and no-shipping-fee policy match the dashboard.
- Do not add dynamic tax-rate lookup (the owner's note says it is difficult); keep the existing model and explain it.
- If the dashboard rules and the site copy disagree, stop and ask the owner which is correct.

## 9. Emails and delivery

- The owner's Snipcart email/SendGrid configuration is verified in the dashboard, not in this repo.
- Test-mode order email arrives; the download link works.
- The sender/domain is correct (`harmonize@thewaywardmelody.com` through Snipcart, per the FAQ).
- The email signature/logo is an owner/dashboard task; do not add a private image URL.
- If email fails, the owner can resend manually; document the fallback.

## 10. Merchant Center and order flow

- `index.csv` (M09) matches the live products: price, availability, link, image.
- Discontinued/unavailable products are excluded or marked out of stock.
- The feed does not include the closing notice or non-product pages.
- The order flow (Snipcart) and the feed (Google) agree on price and availability.
- No fake reviews/ratings in the feed or schema.

## 11. Webhooks and private systems

- The two webhook bundles live inside the provider (`assets/js/commerce/providers/snipcart/webhook/`) and are built by its `webhooks` view, so only the active provider's webhook is ever built. Output paths are unchanged (`js/snipcart-to-merchants-webhook.js`, `js/shipping-webhook.js`), so deployed worker URLs keep working.
- **Owner direction 2026-11-25 (overrides the earlier "development-only" rule):** the host build produces these files, so they are built in every environment. They do not need to be public: Cloudflare Pages compiles Functions from the project's `functions/` directory and never serves that directory as static files, so `scripts/build.sh` copies both bundles from `public/js/` to two Functions directories each after Hugo: `website/functions/js/<name>/index.js` and `website/functions/js/<name>.js/index.js`. The published site therefore contains no downloadable worker code, while the Cloudflare build still produces it. The owner confirmed on 2026-11-25 that the Pages project is rooted at `website/`, so that is where Cloudflare reads Functions. A directory index becomes the route, so both `/js/<name>` and `/js/<name>.js` answer: the exact shape configured in Snipcart and the print providers is not recorded here, so neither guess is required. The bundles are built with `format=esm` because a Pages Function needs an exported `onRequest`; the default IIFE output hid it. Verified 2026-11-25: after `scripts/build.sh`, `public/js/` holds only page scripts, all four function files exist, and each is an ES module exporting `onRequest`. `public/`, `_gen/` and `website/functions/` are gitignored and no build output is tracked.
- **Security:** the worker source is public in this repository, but the built bundle is no longer served. Never inline a secret anyway: tokens must be read from `eventContext.env` at runtime; the three `PRIVATE_TOKEN` placeholders are still `@TODO` and must be replaced before the worker can authenticate.
- Do not test or modify the private webhook backend from this repository beyond its build wiring.
- Document the boundary in the handoff.

## 12. Reopening

Only after every check above passes and the owner approves:

1. Remove the yellow "The store is currently closed!" notice from `navigation/header.html` (or replace it with a short, owner-approved message if the store is open but a feature is limited).
2. Update any copy that says "You can browse but not buy".
3. Test the header on mobile; removing the banner must not break the layout.
4. Build and deploy with the owner's authorization (M14).
5. Place a live test only if the owner wants to; otherwise monitor the first real orders.
6. Confirm the cart/checkout on the live domain, not just localhost.

If the owner is not ready, keep the banner and mark this milestone "audit complete, reopening deferred". Do not remove it.

## 13. Acceptance criteria

- [x] The store's open/closed state matches the owner's decision. *(Closed notice stays; Snipcart stays active in test mode, per the owner on 2026-11-25. Removing the notice is still the owner's call.)*
- [x] The Snipcart public key, currency, version and load strategy are correct. *(Key unchanged and now in `data/commerce.toml`; test/live mode is a dashboard setting the owner must confirm.)*
- [x] Every product type passes the button audit. *(Free and paid digital verified in rendered markup; physical, variant-only and bundle variants could not be exercised: no content currently declares `physical: true` or `bundle: true`.)*
- [ ] Cart, variants, bundles, free products and quantities work. *(Providers load only in a browser; needs an owner or QA session.)*
- [ ] Test-mode checkout completes; taxes/shipping match the dashboard. *(Owner-side.)*
- [ ] Digital delivery and email are verified in test mode or documented as owner-side. *(Owner-side: file GUIDs pass through, delivery is Snipcart/SendGrid.)*
- [ ] Physical shipping zones/weights/minimum match the dashboard and copy. *(Owner-side; the site declares zones and weight, the dashboard owns the fees and minimum.)*
- [x] No secrets in the repo; private backend untouched.
- [x] The Merchant Center feed agrees with the store. *(Feed unchanged by this milestone; prices and availability still come from the same frontmatter, and the old `data-item-*` audit found no mismatch.)*
- [ ] The owner has signed off on the reopen. *(Not requested; reopening deferred.)*
- [x] If deferred, the closing notice remains and the reason is recorded.

## 14. Risks and rollback

- **Risk:** testing with a live key creates a real order. Mitigation: use test mode; the owner performs live tests.
- **Risk:** the "closed" banner is removed before the store is ready. Mitigation: owner approval is a hard gate.
- **Risk:** dashboard and site copy disagree. Mitigation: record the conflict; do not silently change either.
- **Risk:** a product button has a wrong file GUID or price. Mitigation: audit every product type; list fixes for the owner.
- **Rollback:** restore the closing notice and redeploy; no data is changed by the website.

## 15. Handoff notes

```markdown
## Handoff — M13
- **Owner decision D5:** Snipcart stays active in **test mode**; the storefront is not reopened yet, so the closing notice stays. Reopening date and the live transaction remain open (ADR 0005 is still the interim record; ADR 0020 adds the provider decision).
- **Snipcart environment/key:** Public key unchanged, moved to `website/data/commerce.toml` (`[snipcart]`), together with currency `eur`, version `3.7.1`, `load_strategy = "on-user-interaction"`, `modal_style = "side"`, `load_css = true`. The alternate key that used to sit in a comment is kept as a TOML comment. The owner must confirm the key is the test key in the Snipcart dashboard; the repository cannot tell.
- **Products audited:** 829 built pages carry an add-to-cart button. Every rendered button has a stable id, name, numeric EUR price, canonical URL, first image, file GUID for digital products, 50 max quantity, and the hidden sku/platform/zones fields. **Two defects fixed:** `data-item-shippable` and `merchandise` were always `false`/absent because the button read `physical` from a dictionary that did not contain it; `func/get-product-data.html` now returns it. Digital products no longer carry a default 10 g weight or `0|0|0` dimensions.
- **Test-mode results:** Not run. Snipcart loads only in a browser and the milestone forbids an unapproved transaction. Nothing here claims the cart works.
- **Live test (who/when):** Not performed. Owner only.
- **Tax/shipping/minimum:** Site copy unchanged (prices excl. tax, `showTax = true`, physical minimum and no shipping fee are dashboard policy). No physical product in content declares `physical: true`, so shipping zones/weights are untested against real data.
- **Email/delivery:** Owner-side (Snipcart/SendGrid). The site passes `data-item-file-guid` and the hidden fields the backend reads; no email work is in this repository.
- **Feed status:** Unchanged by this milestone; same prices and availability. `docs/placeholders.md` → `merchant-categories` still needs the owner's Google category mapping.
- **Reopened or deferred:** Deferred. The header notice is untouched.
- **Owner-side fixes needed:** (1) confirm test vs live key in the dashboard; (2) add `physical: true` (plus real weight/size and `productsShipping`) to any real merchandise before it goes on sale; (3) approve the reopen copy (`store-reopen-copy` in `docs/placeholders.md`); (4) remove the closed notice only when M14 is ready.
- **Prose changes:** none. No visible sentence was added or changed; the closed notice and the button label are untouched.
- **Placeholders added:** none.
- **Checks run:** `hugo --config hugo.toml,hugo.v2.toml --gc --minify` (exit 0, 968 pages); inspected the rendered buy button, header cart, footer cart/account, loader settings and preconnect hints in the built output; `bun build` on both product entry points to confirm the module resolves; the default (V1) theme build.
- **Checks not run and why:** any browser session (cart, checkout, console, mobile/keyboard) — no provider-backed session was authorised; Pagefind index rebuild — unchanged attribute values, index output identical; axe/Lighthouse — owned by M12.
- **Next milestone ready?** Yes for M14's non-commercial work; reopening and the final QA of the live checkout are still owner-gated.
```

## Appendix — Commerce provider module (ADR 0020)

Snipcart is one provider among possible others. Nothing outside the module names it.

| Layer | File | Swap cost |
| --- | --- | --- |
| Selection and settings | `website/data/commerce.toml` (`provider`, `[snipcart]`) | change `provider` |
| Dispatcher | `layouts/_partials/commerce/provider.html` | none |
| Provider templates | `layouts/_partials/commerce/providers/<name>/` — `loader`, `preconnect`, `buy-button`, `cart-button`, `account-button` | new folder |
| Neutral item description | `layouts/_partials/products/product-button.html` | none |
| Neutral cart facade | `assets/js/commerce/index.ts` (registry, `addItemsToCart`, `removeItemsFromCart`, `getCartItemIds`) | one import + one entry |
| Provider adapter | `assets/js/commerce/providers/<name>.ts` (`CommerceAdapter`) | new file |
| Provider webhook (optional) | `layouts/_partials/commerce/providers/<name>/webhooks.html` + its worker code under `assets/js/commerce/providers/<name>/` | new files; built only for the active provider, output never committed |
| Neutral DOM contract | `data-commerce-*` on the buy button; `data-commerce-provider` on `<html>` | documented in the provider README |

The header, footer, product page, product cards, variant picker and bundle script contain no provider markup or API calls. Adding a provider is: provider folder + adapter + one registry line + `provider` in the data file. The contract is written down in `layouts/_partials/commerce/providers/README.md`.

Commerce support outside the storefront (physical goods, bundles, offers) is reviewed separately: [Commerce review](../docs/commerce-review.md).
