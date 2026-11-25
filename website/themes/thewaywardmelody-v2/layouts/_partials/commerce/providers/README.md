# Commerce provider module

Snipcart is one provider among possible others. Nothing outside this folder and
`assets/js/commerce/providers/` may name a provider.

## What a provider supplies

Templates, in `layouts/_partials/commerce/providers/<name>/`:

| View | Called as | Must render |
| --- | --- | --- |
| `loader.html` | once per page, in `baseof.html` | the provider's client script and settings. Deferred or on-interaction only. |
| `preconnect.html` | in `head.html` | optional `<link rel="preconnect">` hints for the provider's origins. Render nothing if none are needed. |
| `buy-button.html` | once per product/variant, with `.item` | the add-to-cart control. |
| `cart-button.html` | header and footer, with `.class` and `.show_total` | the cart trigger. |
| `account-button.html` | footer | the customer account trigger. |
| `webhooks.html` | once, from `home.html` | the provider's webhook/Worker bundles, or nothing. Hugo writes them into `js/` as ES modules; `scripts/build.sh` copies them to `website/functions/js/<name>/index.js` and `website/functions/js/<name>.js/index.js`, so Cloudflare compiles them as Functions at both `/js/<name>` and `/js/<name>.js` instead of serving them. Output is gitignored and never committed, and no secret may be inlined. Required in every provider folder (the dispatcher errors on a missing view); render nothing when the provider has no webhook. |

Scripts, in `assets/js/commerce/providers/<name>.ts`: a default-exported adapter
implementing `CommerceAdapter` from `assets/js/commerce/types.ts` — `ready`,
`cartItemIds`, `addItems`, `removeItems`. All provider API calls live there.

Then register the adapter in `assets/js/commerce/index.ts` and set
`provider = "<name>"` in `website/data/commerce.toml`.

## The neutral buy button contract

`buy-button.html` owns the whole `<button>`, because providers such as Snipcart
intercept their own markup. It must therefore also carry the neutral hooks that
the page scripts read, so no page script needs to know the provider:

```html
<button type="button" data-commerce-buy
        data-commerce-id="<stable id>"
        data-commerce-name="<item name>"
        data-commerce-price="<number>"
        data-commerce-url="<canonical product url>"
        data-commerce-image="<first image>"
        data-commerce-images="<a|b|c>"
        data-commerce-description="<plain text>"
        data-commerce-categories="<a|b|c>"
        data-commerce-shippable="<true|false>"
        data-commerce-max-quantity="<number>"
        data-commerce-sku="…"            (optional)
        data-commerce-platform="…"       (optional)
        data-commerce-shipping-zones="EU|NA"  (optional)
        data-commerce-weight="…"         (optional)
        data-commerce-size="w|h|l"       (optional)
        data-commerce-file-guid="…"      (optional)
        data-pagefind-filter="…" data-pagefind-meta="…">
    Add To Cart (&euro;15.00)
</button>
```

The `data-pagefind-*` attributes are index-time only; keep them on the button so
search facets keep coming from real products.

`.item` for `buy-button.html` is the provider-neutral dictionary built by
`layouts/_partials/products/product-button.html`: `id`, `name`, `price`, `url`,
`image`, `images`, `description`, `categories`, `shippable`, `max_quantity`,
`size_class`, plus optional `sku`, `platform`, `shipping_zones`, `weight`,
`width`, `height`, `length`, `file`.
