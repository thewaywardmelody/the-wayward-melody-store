# Commerce review — physical goods, merchandise, bundles and offers

**Date:** 2026-11-25
**Scope:** the V2 theme's support for physical goods, merchandise, bundles and marketing offers, after M13 made commerce a provider module ([ADR 0020](adr/0020-commerce-provider-module.md)).
**Method:** code and rendered-markup review of the V2 theme, the commerce module and the production/dev builds. No live checkout, no print-provider test, and no physical or bundle product exists in the content yet, so several paths are latent.

## Verdict in one paragraph

Digital sales are properly supported. Physical goods are *wired* (zones, weight, dimensions, print platform, shippable flag, shipping-rate and order-forwarding webhooks) but only half-covered on the public side: no shipping details in structured data or the feed, zone codes instead of names, a weight default that can hide missing data, and two helpers that disagree about what "physical" means. Bundles exist as a curated page that adds its parts to the cart; there is no bundle price, no bundle SKU, no discount, variant products are silently skipped, and the total ignores variant prices. Marketing offers (sales, limited editions, gift guides) do not exist yet; only date-ranged seasonal banners do.

## 1. Physical goods and merchandise

### What works

| Capability | Where |
| --- | --- |
| `physical`, `productsShipping`, `productsWeight`, `productsSize`, `productsPlatform` frontmatter | product frontmatter contract, `func/get-product-data.html` |
| Physical/Digital label, tagline type and feed sentence | `single.html`, `func/get-tagline.html`, `func/get-feed-description.html` |
| Item data: shippable, weight, dimensions, zones, print platform, `merchandise` category | `products/product-button.html` → provider `buy-button.html` |
| Shipping-zone guess from the visitor's timezone, weight/size/platform facts | `assets/js/variant-picker.ts`, `assets/js/shipping-zones.ts` |
| Shipping rates and minimum order (€35) | `assets/js/commerce/providers/snipcart/webhook/platforms/connect-snipcart.ts` |
| Order forwarding to Printful/Printify | same folder, `platforms/connect-*.ts` |

The magimerchants faction, its icon, theme colour, nav entry and owner copy already exist; the shop simply has no live merchandise (`content/magimerchants/test-item/` is a draft).

### Gaps

1. **No shipping in structured data or the feed.** `seo/schema/product.html` emits an `Offer` with price and availability only; there is no `shippingDetails`, `weight` or `hasMerchantReturnPolicy`, and `index.csv` has no shipping column. Google asks for offer-level shipping for physical goods; without it the account-level setting has to carry everything. *Recommended:* derive `OfferShippingDetails` (zone names, flat/free rule, minimum order) from the same data the webhook uses.
2. **"Physical" has two definitions.** `func/get-product-data.html` treats a page as physical when `physical: true` **or** a print platform is set; `func/is-product-valid.html` treats an item as valid only when it has shipping zones **and** a platform. A page with `physical: true` and no `productsShipping` is labelled Physical on the page while its buy button is dropped as invalid; a platform-only product is the reverse. *Recommended:* one helper decides, the other reads it.
3. **Zones are printed as codes.** The product page says `Ships to: EU, NA`. The readable names ("Europe", "North America") already exist in `shipping-zones.ts` but only in the browser. *Recommended:* a data map used by both the template and the script.
4. **Weight defaults to 10 g.** `get-product-data.html` uses `or .Params.productsWeight 10`, so a physical product that forgot `productsWeight` silently ships as 10 grams. *Recommended:* no default for physical items and a development `warnf`/`errorf` when weight or size is missing.
5. **No stock or per-item quantity limit.** Availability means "the variant list is not empty", and max quantity is hardcoded to 50 in `product-button.html`. Print-on-demand does not need stock, but limited editions, pre-orders and "sold out" cannot be expressed. *Recommended:* optional per-variant `maxQuantity`/`soldOut`, shown honestly (no fake urgency).
6. **No shipping cost or delivery signal on the page.** Shipping is decided at checkout by the webhook (minimum order, free shipping without merchandise). The page cannot say "free shipping over €35" or give a delivery estimate; the copy lives only in FAQ/Terms. *Recommended:* one short line fed from data (owner-approved wording).
7. **The minimum order is duplicated.** `MINIMUM_COST_ORDER = 35` lives in the webhook, while the policy is also visible in site copy. *Recommended:* put it in `data/commerce.toml` and inject it into the webhook bundle at build time, so it cannot drift.
8. **The webhook still has a placeholder secret** (`PRIVATE_TOKEN = "@TODO: Insert from Github Secrets instead"`). The bundle builds, but the deployed worker cannot authenticate until the owner supplies the token as a secret — out of this repository.
9. **Print-provider coverage is one platform deep.** The forwarding code supports Printful and Printify through the same interface, but nothing in the theme records which provider fulfils which variant beyond `platform`; a mixed-platform bundle is untested.
10. **Physical + free is allowed.** `is-product-valid.html` accepts `free: true` for a physical item, which would ship a free good under the minimum-order rule. Probably not intended; needs an owner rule.

## 2. Bundles

### What works

`bundle: true` on a section plus `productsBundled` builds a page that lists the included products, shows a total, and has Add/Remove buttons that put every product on the page into the cart through the provider module. Cards on the page can also add their product directly.

### Gaps

1. **There is no bundle product.** No bundle price, no bundle SKU, no discount: a bundle is a page that adds several cart lines. Any "buy the set for less" offer is impossible today.
2. **The total ignores variant prices.** `layouts/section.html` sums `.Params.price` from each page. Products whose price only exists on variants have no page price, so the total is wrong (or fails on `add nil`).
3. **Variant products are silently skipped.** Cards render a buy button only when `single_button` is true; on a bundle page a multi-variant product shows "(Visit page to pick a variant.)" and the bundle's "Add" therefore never adds it.
4. **Remove is indiscriminate.** "Remove Bundle" removes every product on the page, including a copy the visitor added separately from a product page.
5. **Unavailable parts still count in the total.** The button is disabled, but the displayed price includes items that cannot be bought.
6. **No bundle structured data.** Bundle pages are sections; there is no `Product`/`Offer` describing the set as one purchase.
7. **No bundle content exists**, so all of the above is latent and untested in a real build.

*Recommended order:* make the bundle a first-class purchase option (owner decision: one bundle SKU + backend delivery, or cart lines with an automatic discount), then fix the total, then variant selection on bundle pages, then mark cart lines with a `bundle` custom field so remove only takes what the bundle added.

## 3. Merchandise and marketing offers

### What exists

- `data/promo.toml`: date-ranged seasonal banners (Valentine, Easter, Sinterklaas, Christmas, …) attached to a spell, rendered by `views/promo-data.html`. Editorial only — no prices change.
- `recommended` (Tiamo's Pick badge), `special` (faction listing), `library`, `bundle` flags.
- Cross-sell: "More from this Faction" on product pages; bundle pages as curated sets.
- Merchant Center feed with price, availability, condition, brand and product type.

### What does not exist

- **Sales and deals:** no compare-at price, no sale window, no automatic discount, no coupon surfaced on the site, no `sale_price` in the feed or schema.
- **Limited editions / drops:** no stock, no "last few", no pre-order, no restock notice (and the voice rules forbid fake scarcity, so this must be real data).
- **Gift support:** no gift wrapping, gift note, gift card or "give this course/book" flow.
- **Merchandising blocks:** no gift guides, "complete the set", "also bought", seasonal landing pages, or event collections beyond the promo banner.
- **Marketing beats:** no scheduled launches (publish dates are content dates, not a launch queue), no newsletter (out of contract: no third-party service without approval), no upsell at cart/checkout (Snipcart-side).
- **Merchandise-specific feed fields:** `google_product_category` is still an owner placeholder, and there is no `shipping` or `sale_price` column.

## 4. What we might love to have, in priority order

| # | Idea | Why it fits | Cost / risk |
| --- | --- | --- | --- |
| 1 | **Bundle as one purchase** (bundle price + SKU, discount shown) | The single biggest missing commercial feature; bundles are already curated pages | Owner decision on fulfilment; backend file delivery outside this repo |
| 2 | **Honest sale price** (`salePrice`, `saleEndsAt` per product) with compare-at in the card, page, schema and feed | Seasonal promos already exist; this turns them into real offers | Small template/data change; needs a rule that the cart price equals the displayed price |
| 3 | **Shipping details in schema + feed** and zone names on the page | Required for good Google Shopping behaviour and fewer pre-sale questions | Medium; needs the owner's shipping policy in data |
| 4 | **Physical product essentials** (weight/size required, one "physical" rule, no zone codes, no free-physical loophole) | Removes the ways a real merch item can silently break | Small, contained in helpers and one template |
| 5 | **Per-variant stock / limited editions** with a sold-out state | Real scarcity only; no fake urgency | Data + UI + cart max quantity |
| 6 | **Gift guides / event pages** generated from taxonomies (e.g. "Halloween gift guide", "Classroom starter set") | Marketing beats without new services; reuses spells/charms | Content + one layout; owner copy required |
| 7 | **"Complete the set" cross-sell** from charm/spell on product and bundle pages | Cheap, on-brand, already has the data | Small template change |
| 8 | **Cart-level bundle marker** (custom field) so remove/add is exact | Fixes the current blunt remove | Small JS change, needs a Snipcart custom field |
| 9 | **Delivery estimate and returns line** near the buy box | Physical buyers ask both before buying | Owner copy + one data field |
| 10 | **Gift note / gift card** | Nice for a story-driven shop | Snipcart-side features and backend, not this repo |

## 5. Owner decisions this review needs

1. **Bundle fulfilment:** one SKU with all files delivered by the backend, or several cart lines with an automatic discount? Everything in §2 depends on this.
2. **Discount mechanics:** lower the item price on the page (honest, simple, shows in the feed) or apply a coupon at checkout (invisible until checkout)? The first is recommended for the "no dark patterns" voice.
3. **Shipping policy data:** flat rate vs free-over-threshold, per-zone, and the minimum order — where should the site show it besides FAQ/Terms?
4. **Stock:** print-on-demand forever, or limited editions with real counts?
5. **Physical + free:** allowed or blocked?

## 6. What this review did not check

- No live or test checkout, no print-provider order, no shipping-rate response from the deployed worker.
- No physical or bundle product exists in the content, so every physical/bundle path above is a code-level finding, not an exercised one.
- Pagefind facets, Merchant Center diagnostics and Google's Rich Results Test were not run for these cases.
