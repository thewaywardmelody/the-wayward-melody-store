# ADR 0019 — Video-first product media, card hover previews and captions

- **Status:** Accepted
- **Date:** 2026-11-25
- **Decision owner:** Tiamo Pastoor (direct request, 2026-11-25)
- **Milestone:** M12 follow-up
- **Related:** [M12](../../roadmap/milestone-12-accessibility.md), [ADR 0018](0018-staff-banner-sound-control.md), `website/themes/thewaywardmelody-v2/assets/js/product-preview.ts`

## Context

Product front matter lists media in `image: [...]`. Most products start with a header image and may include a `.webm` later. The theme assumed the first entry was always an image in several places: cards, Snipcart data, Open Graph, the Merchant feed, promos and SEO dimensions.

The owner asked for three changes:

1. The first/chosen product media can be a video.
2. Product cards/summaries play that video automatically on hover.
3. Video galleries get captions.

The first two are straightforward display changes but touch canonical-image paths that must keep working. Captions are a content and accessibility problem: the media list contains 39 videos, 30 silent game clips and 9 narrated Puzzlepages previews. No transcript files exist in the repository.

## Decision

### Video-first galleries

The gallery keeps the front-matter order, so item 1 may be a video. The stage shows its poster image (the first actual image) until the video loads, and the no-JS fallback remains the first image plus links to every media file.

Canonical image consumers are **not** reordered to the video. Cards, Snipcart, Open Graph, JSON-LD, the Merchant feed and promo thumbnails always use the first entry that is actually an image; a product with only video gets the placeholder image. This keeps the feed and social cards valid while the gallery leads with video.

### Card hover previews

A product card with a video gets a hidden, muted, looping `<video>` over its poster image. On mouse hover the clip starts; on leave it pauses, rewinds and hides. It never starts on touch, never starts on keyboard focus, and is disabled entirely under `prefers-reduced-motion: reduce`. It has no controls, no sound and `aria-hidden="true"`; the card link remains the only interactive target.

### Captions

The gallery accepts captions from either:

- a page resource beside the video (`clip.en.vtt` or `clip.vtt`), or
- an explicit front-matter map:

  ```yaml
  captions:
    clip.webm: clip-captions.en.vtt
  ```

A `<track kind="captions" default>` is added to the stage video and the lightbox video. A missing file produces no track. The track label can be set with `captionsLabel` and the language with `captionsLang`.

**No caption files are committed by this ADR.** Thirty clips have no audio. Nine narrated previews need owner-supplied transcripts. Local Whisper drafts were produced during verification but were not accurate enough to publish (Phoneme Home looped; other clips hallucinated phrases), so they were discarded rather than presented as captions. The placeholder register records the exact nine clips.

## Consequences

### Positive

- A product can lead with motion without breaking feeds, social cards or Snipcart.
- Hover previews add life to listings while staying silent, decorative and reduced-motion aware.
- Caption support is real and tested; adding a VTT is now a content-only change.
- Canonical images are correct for every product, even if a future product has no image at all.

### Negative / costs

- The gallery's server-rendered first frame is the poster image; JavaScript swaps in the video. No-JS visitors see the image, not the video.
- Hover previews download video only when hovered (`preload="none"`), but the first hover has a visible load delay.
- Nine videos remain uncaptioned until transcripts are supplied. The pipeline does not solve the content gap.
- Card markup and CSS are slightly heavier for products with video.

### Risks

- Hover autoplay is pointer-initiated, muted and stops on leave, but WCAG 2.2.2 should be revisited if previews become longer or carry information. Do not add sound.
- A future canonical-image consumer could read `Params.image[0]` again and reintroduce a `.webm` in metadata. Use the helpers and keep the feed checks.
- Auto-generated captions must not be shipped without owner review; the drafts from this session are evidence of why.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Reorder the media list so videos always come after images | Contradicts the owner's request to let the first item be a video. |
| Use the first entry for Open Graph/Snipcart as before | A `.webm` is invalid there and would break social cards and the feed. |
| Autoplay previews for everyone on page load | Adds motion and bandwidth without consent; hover is explicit and reversible. |
| Add sound to previews | Autoplay audio is hostile and needs a separate control; previews stay muted. |
| Autoplay on keyboard focus too | Focus traversal would trigger video unexpectedly; hover only, with the product link available. |
| Ship machine-generated captions | The drafts were inaccurate; wrong captions are worse than none. Owner transcripts are required. |
| Put captions only in the lightbox | The stage is where the video usually plays; both need the track. |

## Rollback

- Video-first: remove the gallery's order change (restore the first-image initial item). The canonical-image fixes can stay; they are correct either way.
- Hover previews: delete `product-preview.ts`, its import, the `data-preview-src` attributes and the `.product-summary-preview` markup/CSS.
- Captions: remove the caption lookup and `<track>` code; any VTT files can remain unused.

## Implementation notes

- `func/get-product-data.html` and `func/get-product-images.html` pick the first actual image.
- `func/get-product-preview.html` finds the first video cheaply for cards.
- `func/get-product-media.html` resolves captions without processing video files as images.
- `single.html` leaves the stage inert and passes caption metadata through thumbnails; without JavaScript it is not a dead tab stop.
- `product-media.ts` adds the stage's tabindex and accessible name only after enhancement, renders tracks, keeps a roving thumbnail tabindex and moves focus when arrowing from a thumb.
- `product-preview.ts` owns hover play/pause, reduced-motion checks and visibility cleanup.
- Verification: real CDP key events changed the gallery and status; axe-core 4.14.1 found 0 violations on nine pages; Lighthouse 13.6.0 scored 1.00 on home, the product page and Teachers; a temporary VTT produced the expected track; hover playback advanced 1.18 s and reset to 0 on leave.
