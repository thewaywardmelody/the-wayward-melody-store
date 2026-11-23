# Milestone 13 — Store & Snipcart Readiness

| | |
| --- | --- |
| Status | Not started |
| Depends on | 03, 08 |
| Blocks | 14 |
| Owner decisions | D5 reopening date, test mode, live transaction, shipping/tax confirmation |
| Primary files | `layouts/_partials/snipcart.html`, `layouts/_partials/products/product-button*.html`, `layouts/_partials/navigation/header.html`, product frontmatter |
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

`layouts/_partials/snipcart.html` currently sets:

```js
window.SnipcartSettings = {
  publicApiKey: "…",
  loadStrategy: "on-user-interaction",
  currency: "eur",
  modalStyle: "side",
  loadCSS: true,
  version: "3.7.1"
};
```

Check:

- [ ] The key is the intended **public** key (test vs live) for the environment.
- [ ] No secret key is present anywhere in the repo, client code, logs or docs.
- [ ] Currency is EUR, matching the prices.
- [ ] `loadStrategy` stays `on-user-interaction` for performance.
- [ ] The Snipcart script version is intentional and pinned.
- [ ] The cart and account links use the required classes (`.snipcart-checkout`, `.snipcart-customer-signin`, `.snipcart-items-count`, `.snipcart-total-price`).
- [ ] The Snipcart DOM container is present (`#snipcart` is created by the loader; do not duplicate it).
- [ ] The checkout/account links work on mobile and keyboard.
- [ ] The cart is reachable from every page (header/footer).
- [ ] No console errors from Snipcart on load or open.

Do not change the key without the owner. If a test key is needed, use a local-only dev config or the owner-provided test key; never commit a live secret.

## 5. Product button audit

For each product type (free, paid digital, physical, variant, bundle):

- [ ] `id`/`data-item-id` is stable and unique.
- [ ] `data-item-name` is the real product/variant name.
- [ ] `data-item-price` matches the frontmatter, numeric, EUR.
- [ ] `data-item-url` is the canonical product URL.
- [ ] `data-item-image` is absolute or correctly resolved and points to the first image.
- [ ] `data-item-url` and `data-item-image` are not relative to the wrong page.
- [ ] `data-item-file-guid` is present for digital products and correct.
- [ ] `data-item-shippable` is true only for physical products.
- [ ] `data-item-shipping-zones` matches the real zones (`EU`, `NA`).
- [ ] Weight and dimensions are present for physical products.
- [ ] Categories include the real categories and `merchandise` for physical.
- [ ] Max quantity is sensible.
- [ ] Hidden custom fields (sku, platform, zones) are correct; they are how the owner's backend knows what to deliver.
- [ ] The button has a clear label ("Add to cart (€12.50)").
- [ ] Unavailable products do not show a working add button.
- [ ] Free products show "Add to cart (€0.00)" or "Get for free" honestly.
- [ ] Variants show exactly one button for the selected variant.
- [ ] Bundle add/remove buttons add/remove all included products without duplicates.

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

- The front-end builds two webhook bundles only in development (`home.html`). Confirm they are absent from the production build.
- Do not test or modify the private webhook backend from this repository.
- If the owner asks for a webhook change, stop: it is outside scope and may expose secrets.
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

- [ ] The store's open/closed state matches the owner's decision.
- [ ] The Snipcart public key, currency, version and load strategy are correct.
- [ ] Every product type passes the button audit.
- [ ] Cart, variants, bundles, free products and quantities work.
- [ ] Test-mode checkout completes; taxes/shipping match the dashboard.
- [ ] Digital delivery and email are verified in test mode or documented as owner-side.
- [ ] Physical shipping zones/weights/minimum match the dashboard and copy.
- [ ] No secrets in the repo; private backend untouched.
- [ ] The Merchant Center feed agrees with the store.
- [ ] The owner has signed off on the reopen.
- [ ] If deferred, the closing notice remains and the reason is recorded.

## 14. Risks and rollback

- **Risk:** testing with a live key creates a real order. Mitigation: use test mode; the owner performs live tests.
- **Risk:** the "closed" banner is removed before the store is ready. Mitigation: owner approval is a hard gate.
- **Risk:** dashboard and site copy disagree. Mitigation: record the conflict; do not silently change either.
- **Risk:** a product button has a wrong file GUID or price. Mitigation: audit every product type; list fixes for the owner.
- **Rollback:** restore the closing notice and redeploy; no data is changed by the website.

## 15. Handoff notes

```markdown
## Handoff — M13
- Owner decision D5:
- Snipcart environment/key:
- Products audited:
- Test-mode results:
- Live test (who/when):
- Tax/shipping/minimum:
- Email/delivery:
- Feed status:
- Reopened or deferred:
- Owner-side fixes needed:
- Checks not run and why:
- Next milestone ready? yes/no
```
