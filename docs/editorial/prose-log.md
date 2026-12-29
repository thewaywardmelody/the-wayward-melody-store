# Prose Change Log

Every visible sentence an agent adds, changes, moves or removes goes here. The owner reviews this file to see exactly what changed on the public site and why.

**This file records public copy the agent added or edited.** The plan documents (`ROADMAP.md`, `roadmap/`, `AGENTS.md`, `STYLES.md`, `VOICE.md`, `docs/agents/`) are not public store copy and are not logged here. Owner-written product verse is never changed by an agent.

## Rules

- One row per change, per file.
- Log the exact before/after (or "—" for new text, "removed" for deletions).
- Link the milestone.
- Write "owner" in **Approved by** only when the owner wrote or explicitly approved that text.
- Write "pending" until approval; do not mark a page done while a row is pending.
- If a change is structural and the wording is identical, log it as "markup only" with a short note.
- Product verse is never changed by an agent. If it ever is, it must be owner-written and marked "owner".
- Keep the log in sync with the file; do not log changes that were reverted.
- Placeholders go in [docs/qa/launch-signoff.md](../qa/launch-signoff.md), not here, until they become real copy.

## Columns

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |

## Example (not a real change)

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-23 | M06 | `website/content/_index.md` | `Welcome!` | `Play games. Learn naturally.` | Replace the generic welcome with the value proposition. | pending |

## Current log

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-25 | — (owner request) | `website/i18n/en.toml`, `website/i18n/nl.toml` | — | `Happy New Year!`, `Happy winter!`, `Happy Valentine's Day!`, `Happy Easter!`, `Happy Mother's Day!`, `Hello, spring!`, `Happy Father's Day!`, `Hello, summer!`, `Back to school!`, `Happy World Animal Day!`, `Happy Halloween!`, `Happy Sinterklaas!`, `Merry Christmas!`, `Dismiss the seasonal greeting` / `Gelukkig nieuwjaar!`, `Fijne winter!`, `Fijne Valentijnsdag!`, `Vrolijk Pasen!`, `Fijne Moederdag!`, `Hallo, lente!`, `Fijne Vaderdag!`, `Hallo, zomer!`, `Terug naar school!`, `Fijne Werelddierendag!`, `Fijne Halloween!`, `Vrolijk Sinterklaas!`, `Vrolijk kerstfeest!`, `Sluit de seizoensgroet` | One short seasonal greeting per occasion in the new dynamic theme (ADR 0021); the owner asked for these emoji-and-message variants on 2026-11-25. | pending |, `Subjects`, `Articles`, `Information`, `Devlogs`, `Updates`, `Wisdom` / `Volledig`, `Niveaus`, `Vakken`, `Artikelen`, `Informatie`, `Devlogs`, `Updates`, `Wijsheid` | Group labels and rows for the header's new Curriculum and Library fold-outs; the informational rows reuse the existing footer keys. | pending |
| 2026-11-25 | M07 | `website/i18n/en.toml`, `website/i18n/nl.toml` | `Switch to light mode` / `Switch to dark mode` (header) | `Theme`, `Light`, `Dark`, `High contrast` / `Thema`, `Licht`, `Donker`, `Hoog contrast` | The header's lone icon becomes a named mode picker with three modes; the footer button keeps its two existing labels. | pending |
| 2026-11-25 | M07 | `website/i18n/en.toml`, `website/i18n/nl.toml` | — | `Language` / `Taal` | Accessible name for the header's new language picker; the language names themselves come from `hugo.toml`. | pending |
| 2026-11-25 | M14 | 19 content files | links to missing or draft pages | the same wording, with the dead link removed or the URL corrected to the existing page | internal link audit: 0 broken links | markup only |
| 2026-11-23 | M02 | `website/themes/thewaywardmelody-v2/layouts/_partials/skip-link.html` | — | `Skip to content` | Accessibility skip link for the V2 shell. | pending |
| 2026-11-23 | M02 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/footer.html` | — | `Shop`, `Learn`, `Reading mode` | Footer shell headings; all link labels are reused from V1. | pending |
| 2026-11-23 | M03 | `website/themes/thewaywardmelody-v2/layouts/taxonomy.html` | `Search` (V1 banner heading on every taxonomy index) | the taxonomy's real title (e.g. `Charm`, `Level`) | V1 reused the search heading by accident; V2 uses the page title. | pending |
| 2026-11-23 | M03 | `website/themes/thewaywardmelody-v2/layouts/search/single.html` | — | `Search` | Added a real page heading where V1 rendered the search UI without an `h1`. | pending |
| 2026-11-23 | M03 | `website/themes/thewaywardmelody-v2/layouts/404.html` | — | `Page not found` | New 404 route; V1 had no `404.html`. | pending |
| 2026-11-23 | M03 | `website/themes/thewaywardmelody-v2/layouts/404.html` | — | `The page you were looking for is not here. It may have moved, or the link may be wrong.` and `Try one of these instead:` | Recovery copy for the new 404 page. | pending |
| 2026-11-23 | M03 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/header.html` | — | store-closed notice | Reused the V1 store-closed prose verbatim in the V2 header; wording unchanged. | pending |
| 2026-11-23 | M03 | `website/content/info/curriculum-old/index.md` | `{{< banner-image title="Level N" >}}` | `{{< banner-image title="Level N" level="2" >}}` | Structural heading level only (`h1` → `h2`); wording unchanged. | markup-only |
| 2026-11-23 | M03 | `website/content/info/library/devlogs/the-creation-of-tessellas-toolbox/index.md` | `# Conclusion` | `## Conclusion` | One `h1` per page; wording unchanged. | markup-only |
| 2026-11-23 | M04 | `website/themes/thewaywardmelody-v2/layouts/_partials/views/staff-banner.html` | `Sound on` / `Sound off` | — (removed 2026-11-24) | Added with the first M04 pass, then removed on owner review: the toggle was UI junk, and audio is click-only on the home hero. | pending |
| 2026-11-23 | M04 | `website/themes/thewaywardmelody-v2/layouts/styleguide/single.html` | `Static placeholder; M04 adds the generated notes.` | `Seeded staff, generated notes` | Style tile now shows the finished component. | pending |
| 2026-11-23 | M04 | `website/themes/thewaywardmelody-v2/layouts/styleguide/single.html` | `The staff header shrinks to 14 rem and the display title steps down.` | `The staff header uses less vertical padding and shows fewer notes.` | Mobile note matches the content-driven banner height. | pending |
| 2026-11-23 | M04 | `website/themes/thewaywardmelody-v2/layouts/404.html` | `404` eyebrow plus `Page not found` heading | `Page not found` heading with a `404` subtitle | Structural move into the staff banner; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/data/characters.toml` | — | Eight registry alt strings: "Professor Panda, a panda in a mortarboard, glasses, bow tie and blue jacket"<br>"Wisdom Witch, a grey-haired witch in a starry hat and robe holding a wand"<br>"Professor Parrot, a red-and-blue parrot in a mortarboard holding a pointer"<br>"Professor Penguin, a penguin in a mortarboard and bow tie holding a pointer"<br>"Activipaca, a pastel rainbow alpaca wearing a bell"<br>"Game Giraffe, a giraffe holding a crossed-out sign"<br>"Testceratops, a green triceratops holding a checklist"<br>"Redmark Panda, a panda holding a red marking tool" | Accessible descriptions for meaningful placements; decorative placements use `alt=""`. | pending |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/styleguide/single.html` | `The staff sits behind the title and never competes with it. The character is a neutral placeholder, not AI art, until the M05 registry wires the real cast.` | `The registry in data/characters.toml supplies the image, alt text and default size. The dashed block is the neutral placeholder used when art is missing; it is never a broken image and never AI art.` | Style tile now shows the finished character component and its placeholder state. | pending |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/the-helpful-hat/single.html` | `Unsure where to start? Unsure which resources to pick when exploring a topic? No problem! The Helpful Hat is here to help!` (in the normal text flow) | `Unsure where to start? Unsure which resources to pick when exploring a topic? No problem! The Helpful Hat is here to help!` (inside a speech bubble beside Wisdom Witch) | Anchored composition requested by the owner; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/_partials/views/section-foldable.html` | four literal `</div>` code fragments on Free Resources; 241 across 73 V2 pages | — (removed) | The partial emitted an indented closing tag that Markdown parsed as a code block; single-line HTML fixes the root cause. Wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/content/_index.md` | two intro paragraphs in the normal flow | the same two paragraphs inside Professor Panda's speech bubble | Character integration requested by the owner; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/content/quizmasters/_index.md` | three intro paragraphs in the left double-view column | the same three paragraphs inside Testceratops's speech bubble | Owner example: the Quizmasters intro should be something the character is saying. Wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/content/info/contact/index.md` | first paragraph in the normal flow | the same paragraph inside Professor Parrot's speech bubble | Give the contact page a speaking guide; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/content/info/library/devlogs/_index.md` | intro sentence in the normal flow | the same sentence inside Redmark Panda's speech bubble | Series identity for the library index; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/content/info/library/updates/_index.md` | intro sentence in the normal flow | the same sentence inside Redmark Panda's speech bubble | Series identity for the library index; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/_shortcodes/remark.html` | every remark rendered as a generic tinted callout | the same remark body and `REMARK!` label inside a compact Redmark Panda bubble | The owner asked the panda to speak all remarks; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/404.html` | recovery paragraphs and link list in the normal flow | the same copy inside Game Giraffe's speech bubble | Give the error page a friendly speaker; wording unchanged. | markup-only |
| 2026-11-24 | M05 | `website/themes/thewaywardmelody-v2/layouts/free-resources/single.html` | Direct Links paragraph in the normal flow | the same paragraph inside Activipaca's speech bubble | Give the free-resources section a speaking guide; wording unchanged. | markup-only |

| 2026-11-24 | M06 | `website/themes/thewaywardmelody-v2/layouts/home.html` | — (new home template) | `Games that teach` (h1)<br>`A curriculum of games, stories, puzzles and quests` (banner subtitle) | Hero promise plus the one-line breadth statement. Alternatives are listed in the milestone handoff. | owner |
| 2026-11-24 | M06 | `website/themes/thewaywardmelody-v2/layouts/home.html` | — | `Teaching resources for teachers and homeschooling parents, plus games and stories for curious children. Pick a topic, follow the path and learn by playing.` | Hero subhead: audience, product and first action in two sentences. | owner |
| 2026-11-24 | M06 | `website/themes/thewaywardmelody-v2/layouts/home.html` | — | `Find your first lesson`<br>`Try a free resource`<br>`Browse the curriculum`<br>`Ask the Helpful Hat`<br>`Browse all free resources`<br>`Read the philosophy`<br>`Read the library`<br>`Read all questions`<br>`Search for a topic`<br>`Browse the full curriculum` | Link labels. The CTAs are the milestone's build defaults; the rest name the destination. | owner |
| 2026-11-24 | M06 | `website/themes/thewaywardmelody-v2/layouts/home.html` | — | `Pick a subject, or jump straight into a topic.`<br>`A path, not a pile`<br>`Every Faction is a step on the same path: spark an interest, practise it, test it, puzzle over it, escape into it, and finally play a game that uses it. Start wherever you are comfortable.`<br>`Start where they are`<br>`Six levels, from first steps to independent exploration. Each one lists the ages and the school years it roughly covers.`<br>`Why this store exists`<br>`Try before you buy`<br>`From the library`<br>`Devlogs, updates and longer pieces about games, learning and how the store is made.`<br>`Questions` | Section headings and ledes. `What do you want to teach today?` and the Free Resources rule are the owner's existing wording, reused unchanged. | owner |
| 2026-11-24 | M06 | `website/themes/thewaywardmelody-v2/layouts/home.html` | — | `Stories, music and art to spark an interest.`<br>`Worksheets, lesson material and practice.`<br>`Quizzes and trivia to test what you know.`<br>`Puzzles and logic challenges.`<br>`Escape rooms that combine it all.`<br>`Board games and video games.`<br>`The source files behind the work.`<br>`Physical goods and merchandise.` | One line per Faction on the path. The six core purposes follow the milestone's own wording. | owner |
| 2026-11-24 | M06 | `website/themes/thewaywardmelody-v2/layouts/home.html` | — | `Learning through play` / `The resources are games and activities first. The learning is built into how they work.`<br>`A real path` / `Every topic connects to the next, from first sounds to full games.`<br>`Pay once` / `No subscription, no ads, no tracking, and no account needed to browse.`<br>`Made by one person` / `One independent maker designs the stories, games and worksheets. Nothing here is mass-produced.` | The promise block that replaces the joke reviews. | owner |
| 2026-11-24 | M06 | `website/themes/thewaywardmelody-v2/layouts/home.html` | — | `The Helpful Hat takes a topic and picks a varied bundle of resources for it, in the order we recommend teaching them. Useful when you do not know where to start.` | Helpful Hat explanation; the tool itself stays on its own page. | owner |
| 2026-11-24 | M06 | `website/themes/thewaywardmelody-v2/layouts/home.html` | — | `What ages is this for?`<br>`Is this a full curriculum?`<br>`Do I need to print things?`<br>`What do I get for the price?`<br>`Is there a subscription?`<br>`Can I use this in a classroom?`<br>`Pick a topic and begin.`<br>`Paid resources are one-time purchases. The free ones stay free.` | FAQ labels, each linked to the page that answers it, and the closing call to action. | owner |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/header.html` | `Full Curriculum`<br>`Help! What should I choose?` (top-level links) | `Curriculum`<br>`Factions` (a disclosure listing the eight Faction pages) | Teacher-first primary navigation from the milestone; the long Help question moves to the footer as `Helpful Hat`. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/header.html` | — | `Menu` (button and panel title)<br>`Close`<br>`You are in {{ Faction }}.` | Mobile menu controls and the context line inside the Factions list. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/footer.html` | `Shop`<br>`Fine details`<br>`Reading mode` (group headings) | `Explore`<br>`Learn`<br>`Store`<br>`About`<br>`What we promise` (collapsed summary) | Four footer groups from the milestone; the promise list is kept verbatim but collapsed. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/footer.html` | `Help! What should I choose?` | `Helpful Hat` | Short footer label; the page itself is unchanged. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/footer.html` | — | `Subjects` | Link to the subject list, added to the Learn group. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/search/single.html` | — | `Search the store` (h2)<br>`Type a topic, a subject or a product name into the box. Start broad and narrow down if you get too many results.`<br>`Not sure what to type?`<br>`Browse the curriculum`<br>`Ask the Helpful Hat`<br>`Browse the free resources`<br>`Read the library` | Search page instruction and its empty-state links. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/assets/js/search.ts` | — | placeholder `Try a topic, subject or product name`<br>`Nothing matched that. Try a broader topic, or browse the curriculum below.`<br>label `Search the store` | Pagefind wording so results and the empty state explain the next step. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/the-helpful-hat/single.html` | — | `Topic` (label)<br>`Suggest` (button)<br>`Start typing to see the topics we have, pick one, then choose Suggest.`<br>`Pick a topic above to see a lesson plan. For example, try {{ topic }}.` | Visible control labels and the empty state for the Hat. The existing intro paragraphs are unchanged. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/the-helpful-hat/single.html` | — | `The Helpful Hat needs JavaScript`<br>`The hat builds your lesson plan in the browser. You can still browse the curriculum and open any topic below.`<br>`All topics` | No-JS fallback note and the collapsible topic list. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/assets/js/helpfulHat.ts` | — | `One resource from each Faction that has one for this topic, in the recommended teaching order.`<br>`Try another combination`<br>`No topic matches "{{ text }}". Check the spelling or pick a topic from the list.`<br>`We have no resources for "{{ topic }}" yet. Try another topic.` | Explanation, reshuffle button and the two error states. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/404.html` | `The page you were looking for is not here. It may have moved, or the link may be wrong.` | `This page wandered off.` | Shorter, blame-free line from the milestone; the recovery list below it stays. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/404.html` | `Search the store`<br>`Full curriculum` | `Helpful Hat`<br>`Library`<br>`Search for it` (heading) | The 404 now points at the five destinations the milestone names. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/curriculum/single.html` | — | `The path`<br>`Six levels`<br>`Not sure where to start? The Helpful Hat picks a handful of resources for one topic.`<br>`Ages: {{ ages }}` | Path summary, jump-link heading, Hat pointer and the card age label. The page's existing intro copy is untouched. | pending |
| 2026-11-24 | M07 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/pagination.html` | `No previous page :(`<br>`No next page :(` | — (removed) | Dead status text; the controls are simply omitted when there is no previous or next page. | pending |
| 2026-11-24 | M07 follow-up | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/header.html` | `Cart (0)` | `Cart (0) €0.00` | M07 asks for the cart count and total; Snipcart fills both values. | pending |
| 2026-11-24 | M08 | `website/themes/thewaywardmelody-v2/layouts/_partials/products/product-list.html`<br>`.../product-list-external.html` | — (nothing rendered) | `No resources to show here yet. Browse the curriculum to find something to teach.` | Empty state with a next step instead of a blank list. | pending |
| 2026-11-24 | M08 | `website/themes/thewaywardmelody-v2/layouts/_partials/products/product-summary.html`<br>`.../product-summary-small.html`<br>`.../layouts/single.html` | — | `Tiamo's Pick` | Owner-chosen recommendation badge; renders only with `recommended: true`. | pending |
| 2026-11-24 | M08 | `website/themes/thewaywardmelody-v2/layouts/single.html` | — | `Brand:`<br>`Version`<br>`Updated`<br>`What changed`<br>`More from this Faction` | Optional product metadata labels and the related-products heading; all but the heading render only when the frontmatter exists. | pending |
| 2026-11-24 | M08 | `website/themes/thewaywardmelody-v2/layouts/single.html` | — | `No AI was used in the creation of this product.`<br>`AI was used as a tool in parts of the creation process.`<br>`Some assets were created with AI assistance.` | AI-usage labels from the milestone. The `assisted`/`some-assets` wording is owner-approved in M08; the policy and per-product values are still open. | pending |
| 2026-11-24 | M08 | `website/themes/thewaywardmelody-v2/layouts/single.html`<br>`.../assets/js/productMedia.ts` | — | `Previous media`<br>`Next media`<br>`Media 1 of {{ n }}`<br>`Image {{ n }} of {{ n }}`<br>`Video {{ n }} of {{ n }}`<br>`Audio {{ n }} of {{ n }}`<br>`Show image {{ n }} of {{ n }}`<br>`Play video {{ n }} of {{ n }}`<br>`Play audio {{ n }} of {{ n }}` | Gallery control and status labels for screen readers. | pending |
| 2026-11-24 | M08 | `website/themes/thewaywardmelody-v2/layouts/_shortcodes/image-carousel.html` | — | `Image gallery` | Accessible name for the shortcode gallery. | pending |
| 2026-11-24 | M08 | `website/themes/thewaywardmelody-v2/layouts/section.html` | — | `Some resources in this bundle are currently unavailable.` | Honest bundle state; the add button is disabled at the same time. | pending |
| 2026-11-24 | M08 | `website/themes/thewaywardmelody-v2/layouts/_shortcodes/image-placeholder.html`<br>`website/content/info/philosophy/index.md`<br>`.../printing-tips/index.md`<br>`.../how-to-install-our-games/index.md` | — | `Illustration placeholder` (development only)<br>`An Apprentice walking from a grey, conventional classroom toward a warm magical library and game table. Hopeful, quiet, no text.`<br>`A real printer dialog showing grayscale and pages-per-sheet settings; crop to the relevant controls, no personal data.`<br>`A downloaded game folder with the operating-system folders and the game executable visible; redact personal paths.` | Development-only reserved frames; production builds render nothing. Briefs are registered in `docs/placeholders.md`. | pending |
| 2026-11-24 | M08 | `website/themes/thewaywardmelody-v2/layouts/single.html`<br>`.../product-details.html` | pay-once promises in the Details column | the same list in the buy box | Structural move; wording unchanged. | markup-only |
| 2026-11-24 | M09 | `website/themes/thewaywardmelody-v2/layouts/_partials/func/get-title.html` | — | `<title>` patterns: `Educational Games & Teaching Resources` (home), `<Subject> Teaching Resources`, `Level n — <label>`, `<Topic> — Teaching Resources`, `Language: <name>`, `<Property>: <value>`, and `— Page n` on paginated views | Unique, human titles per M09 §3.1; the short brand name follows every title. | pending |
| 2026-11-24 | M09 | `website/themes/thewaywardmelody-v2/layouts/_partials/func/get-meta-description.html` | — | `The Wayward Melody sells educational games, stories, puzzles and teaching resources for teachers, parents and curious children.` | Honest site fallback for pages without their own summary. | pending |
| 2026-11-24 | M09 | `website/themes/thewaywardmelody-v2/layouts/_partials/func/get-meta-description.html` | — | `<Product title> is a Level n <subject> resource.` | Generated plain opening for product meta descriptions; the rest is the product's own prose, never the verse. | pending |
| 2026-11-24 | M09 | `website/themes/thewaywardmelody-v2/layouts/_partials/func/get-meta-description.html` | — | `Page n of m.` prefix on paginated views | Keeps every public description unique without inventing a subject sentence. | pending |
| 2026-11-24 | M09 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/breadcrumbs.html` | the trail built inline from `.Ancestors` | the same trail built by `func/get-breadcrumbs.html` | Markup only; the visible trail and the BreadcrumbList schema now share one list. | markup-only |
| 2026-11-24 | M09 | `curriculum/single.html`<br>`_partials/navigation/quick-links-block.html`<br>`_partials/navigation/curriculum-navigation-block.html`<br>`_partials/products/product-details.html`<br>`_partials/func/get-spell-matching-faction.html`<br>`_partials/func/get-tagline.html` | `/spell/<topic>`<br>`/charm/<type>` | `/spell/<topic>/`<br>`/charm/<type>/` | Trailing slashes match Hugo's URL structure and stop internal 404s. | markup-only |

| 2026-11-24 | M09 | `website/themes/thewaywardmelody-v2/layouts/taxonomy.html` | — | `No resources use this property yet. Browse another property in the footer, or start from the Curriculum.` | Empty taxonomy containers were blank; the sentence explains the state and offers a next step. | pending |
| 2026-11-24 | M09 | `website/themes/thewaywardmelody-v2/layouts/taxonomy.html` | — | `More information` | Heading for term pages that have owner content but no products yet, linked instead of orphaned. | pending |
| 2026-11-24 | M09 | `website/themes/thewaywardmelody-v2/layouts/_partials/func/get-feed-description.html` | — | `Contents: …` / `Level 3, Musical album, English, in the Explorers collection.` / `Part of the X topic.` / `This is a digital download. The files are available immediately after checkout; no account or subscription is required.` | Merchant Center needs a substantial plain description; these sentences add only the product's own facts, contents and delivery terms, never verse. | pending |
| 2026-11-24 | M09 | `website/themes/thewaywardmelody-v2/layouts/_partials/func/get-term-label.html` | `True` / `En` | `Textless: Yes` / `English` | Boolean and language term pages showed raw values in the heading, breadcrumb and description. | pending |

| 2026-11-24 | M09 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/footer.html` | `Subjects` link in the Learn group | `Browse by` heading with `Topics`, `Product Types` and the taxonomy names, plus an `Info` link in About | Give every taxonomy container a real link instead of leaving 24 hubs orphaned; the two renamed labels match the words the site already uses for spells (topics) and charms (product types). | pending |
| 2026-11-24 | M09 | `website/content/teachers/themed/summer/busy-book-level-1/index.md`<br>`website/content/teachers/themed/summer/busy-book-level-2/index.md` | `Summer Busy Book` (both) | `Summer Busy Book (Level 1)` / `Summer Busy Book (Level 2)` | Owner decision: the two products had identical titles. | owner |
| 2026-11-24 | M09 | `website/content/info/curriculum-old/index.md` | `Curriculum` legacy page and its body | removed; `/info/curriculum-old/` redirects to `/info/curriculum/` | Owner decision: remove the outdated duplicate curriculum page without breaking old links. | owner |

### M10 — Marketing, copy and landing pages

The first twelve rows change the search-facing title or description, never a visible sentence. The rows after them add the two audience pages, the four FAQ answers, the footer links, the foldable Q&A conversion and the home tagline. Every M10 row is now **approved by the owner (2026-11-24)**; the two Q&A conversion rows and the staff-banner kicker slot are markup-only.

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-24 | M10 | `website/content/_index.md` | title unchanged<br>description: `Welcome to The Wayward Melody. Take a seat, one that doesn’t growl at you. Browse the magical library with walking books.` | description: `Educational games, stories, puzzles and teaching resources for teachers, homeschooling parents and curious children. Pay once, with no subscription or tracking.` | Home targets “educational games” in the §3 map. The welcome stays as the page body. | owner |
| 2026-11-24 | M10 | `website/content/explorers/_index.md` | title: `Explorers \| The Wayward Melody`<br>description: `All of life and learning starts by exploring. Exploring the world, being nosy, getting inspired by what others are doing or making. Get inspired. Get curious.` | title: `Educational Stories for Children \| The Wayward Melody`<br>description: `Educational stories, music and art for children: picture books, novels, songs and games that spark curiosity before the lessons begin in the Explorers Faction.` | Explorers targets “educational stories”. The visible h1 and intro are unchanged. | owner |
| 2026-11-24 | M10 | `website/content/teachers/_index.md` | title: `Teachers \| The Wayward Melody`<br>description: `Check out all the educational materials and activities this webshop has to offer!` | title: `Teaching Resources for Teachers \| The Wayward Melody`<br>description: `Printable teaching resources for teachers and homeschooling parents: worksheets, busy books and lesson material mapped to levels and topics.` | Teachers targets “teaching resources”. The visible h1 and intro are unchanged. | owner |
| 2026-11-24 | M10 | `website/content/quizmasters/_index.md` | title: `Quizmasters \| The Wayward Melody`<br>description: `Check out our trivia experiences! These include pub quizzes, educational quizzes, and general trivia games.` | title: `Classroom Quiz Games and Trivia \| The Wayward Melody`<br>description: `Classroom quiz games and trivia kits for any group size, from pub-style quiz nights to educational quizzes that test what students already know.` | Quizmasters targets “classroom quiz games”. The visible h1 and intro are unchanged. | owner |
| 2026-11-24 | M10 | `website/content/puzzlepages/_index.md` | title: `Puzzlepages \| The Wayward Melody`<br>description: `Check out our engaging and educational puzzle experiences in the Book of Puzzlepages!` | title: `Printable Puzzles for Kids \| The Wayward Melody`<br>description: `Printable puzzles for kids that practice logic, counting and vocabulary. Each puzzle pack adds a new rule and a new challenge to solve at home or in class.` | Puzzlepages targets “printable puzzles for kids”. The visible h1 and intro are unchanged. | owner |
| 2026-11-24 | M10 | `website/content/runaways/_index.md` | title: `Runaways \| The Wayward Melody`<br>description: `This Faction contains group activities (that are not necessarily a game).` | title: `Printable Escape Rooms \| The Wayward Melody`<br>description: `Printable escape rooms for classrooms and families. Download the kit, print the pages, and play a one to two hour collaborative puzzle adventure.` | Runaways targets “classroom escape room”. The visible h1 and intro are unchanged. | owner |
| 2026-11-24 | M10 | `website/content/gamiverses/_index.md` | title: `Gamiverses \| The Wayward Melody`<br>description: `This category is the “final boss” of this online store, because it contains board games and video games!` | title: `Educational Board Games \| The Wayward Melody`<br>description: `Educational board games and video games that teach a topic through play, from cooperative games for young children to competitive classroom games.` | Gamiverses targets “educational board games”. The visible h1 and intro are unchanged. | owner |
| 2026-11-24 | M10 | `website/content/info/curriculum/index.md` | title: `Curriculum \| The Wayward Melody`<br>description: `Curriculum Welcome to the curriculum page. It displays all the topics to teach, in the recommended order, split up by subject.` | title: `Homeschool Curriculum by Level \| The Wayward Melody`<br>description: `A homeschool curriculum guide by level and subject, mapped to ages and school years in the US, UK, Australia and the Netherlands. Start anywhere.` | Curriculum targets “homeschool curriculum”. “Guide” keeps the claim honest. The duplicated heading prefix is gone. | owner |
| 2026-11-24 | M10 | `website/content/info/free-resources/index.md` | title: `Free Resources \| The Wayward Melody`<br>description: `Free Resources Our goal is to improve education for all. We would give all our work away for free … if we did not need money to survive!` | title: `Free Teaching Resources \| The Wayward Melody`<br>description: `Free teaching resources and printable games to try before you buy. No account, no newsletter and no subscription required, and no tracking at all.` | Free Resources targets “free teaching resources”. The duplicated heading prefix is gone. | owner |
| 2026-11-24 | M10 | `website/content/info/the-helpful-hat/index.md` | title: `The Helpful Hat \| The Wayward Melody`<br>description: `Unsure where to start? Unsure which resources to pick when exploring a topic? No problem! The Helpful Hat is here to help!` | title: `What Should I Teach? The Helpful Hat \| The Wayward Melody`<br>description unchanged | Helpful Hat targets “what should I teach”. The owner's description is left exactly as written. | owner |
| 2026-11-24 | M10 | `website/content/info/library/_index.md` | title: `Library \| The Wayward Melody`<br>description: `Welcome to the Library! It contains both our blog and words of wisdom.` | title: `Game-Based Learning Library \| The Wayward Melody`<br>description: `Essays and devlogs about game-based learning: how games teach, how the resources are made, and what works in a classroom or at home with children.` | Library targets “game-based learning”. The visible intro is unchanged. | owner |
| 2026-11-24 | M10 | `website/content/info/about/index.md` | title: `About \| The Wayward Melody`<br>description: `Once upon a time, there was a boy who liked to play. He made nice games, he wrote fun books, and he's still doing that today.` | title: `About the Store and the Maker \| The Wayward Melody`<br>description: `The story behind The Wayward Melody: an independent store of educational games, stories and teaching resources, made by Tiamo Pastoor in the Netherlands.` | About names the store and the maker plainly; the prologue remains the page's opening. | owner |
| 2026-11-24 | M10 | `website/content/info/for-teachers/index.md` | — | New page: **For Teachers: Classroom Resources** (`metaTitle`: `Classroom Teaching Resources`; `metaDescription`: `Practical teaching resources for the classroom: printable lesson material, quizzes, puzzles and escape rooms, with advice on printing, group sizes and reuse.`). Full draft below. | M10 §4 audience page, built at the owner's request (ADR 0015). | owner |
| 2026-11-24 | M10 | `website/content/info/for-parents/index.md` | — | New page: **For Parents and Homeschoolers** (`metaTitle`: `Homeschool Resources and Activities`; `metaDescription`: `Homeschool resources and low-prep activities for learning at home: a path through topics, stories, games and printables for curious children.`). Full draft below. | M10 §4 audience page, built at the owner's request (ADR 0015). | owner |
| 2026-11-24 | M10 | `website/content/info/faq/index.md` | — (no entry) | New answer under **Teaching & Using the Resources**: `Start with the age, then ignore it if it does not fit. Every resource lists a level and an age range, and the Curriculum page maps all six levels to the school years used in the US, UK, Australia and the Netherlands.`<br><br>`Children develop at different speeds, so a level is a starting point, not a test. If you are still unsure, pick a topic in the Helpful Hat and start with the first resource it suggests, or try a free resource first. The For Parents and Homeschoolers page walks through the same choice in more detail.` | M10 §5.5: the FAQ had no direct answer to the level question. | owner |
| 2026-11-24 | M10 | `website/content/info/faq/index.md` | — (no entry) | New answer under **Teaching & Using the Resources**: `No. It is a curriculum guide and a growing library of resources, not a complete programme with daily lesson plans, tests and record-keeping.`<br><br>`The Curriculum page shows the topics in the recommended order and maps them to ages and school years, so you can use it as a reference or to fill gaps in another curriculum. If you need a complete package for every subject and every day, this store is not that. The For Parents and Homeschoolers page explains how to use it at home.` | M10 §5.5: the FAQ had no direct answer to the full-curriculum objection. | owner |
| 2026-11-24 | M10 | `website/content/info/faq/index.md` | — (no entry) | New answer under **Teaching & Using the Resources**: `Yes. Print or open a resource and use it with a whole class, a small group or one student. You do not need a special license, and you can print the material again for another class or group.`<br><br>`The Teachers faction collects the worksheets and lesson material; Quizmasters, Puzzlepages and Runaways have the quizzes, puzzles and escape rooms. The For Teachers page covers printing, group sizes, setup time and reuse, and the printing tips cover cheaper settings.` | M10 §5.5: classroom use was only answered inside the Faction pages. | owner |
| 2026-11-24 | M10 | `website/content/info/faq/index.md` | — (no entry) | New answer under **Teaching & Using the Resources**: `No. Everything is pay once. There is no subscription, no membership, no recurring charge, and no account required to browse.`<br><br>`Paid resources are one-time purchases; free resources stay free, and older products become free over time. If a product is updated, the update is included. The free resources page explains the rule and what is free right now.` | M10 §5.5: the subscription objection had no FAQ entry. | owner |
| 2026-11-24 | M10 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/footer.html` | Learn group: `Curriculum`, `Helpful Hat`, `Free Resources`, `Library` | adds `For Teachers` and `For Parents` after `Library` | Make the approved audience pages reachable without adding two more items to the primary header. | owner |
| 2026-11-24 | M10 | `website/content/info/for-teachers/index.md` | three Q&As as bold lead-in paragraphs | the same three Q&As inside `section-foldable` shortcodes | Owner requested FAQ-style fold/unfold for the question-answer sections; wording unchanged. | markup-only |
| 2026-11-24 | M10 | `website/content/info/for-parents/index.md` | four Q&As as bold lead-in paragraphs | the same four Q&As inside `section-foldable` shortcodes | Owner requested FAQ-style fold/unfold for the question-answer sections; wording unchanged. | markup-only |
| 2026-11-24 | M10 | `website/themes/thewaywardmelody-v2/layouts/home.html` | — (the hero had no kicker) | `Play games. Learn naturally.` | Owner's home-page tagline, placed as the hero kicker above the h1. | owner |
| 2026-11-24 | M10 | `website/themes/thewaywardmelody-v2/layouts/_partials/views/staff-banner.html` | no kicker slot | optional `kicker` slot above the title | Reusable hero kicker for the home tagline; wording supplied by `home.html`. | markup-only |
| 2026-11-25 | M12 | `website/themes/thewaywardmelody-v2/layouts/_partials/views/staff-banner.html` | — (no sound control) | `Sound on` / `Sound off` | Visible mute for the optional hero notes, required by contract §8 and M12; supersedes ADR 0006 with ADR 0018. The labels spell out the state so `aria-pressed` is not inverted. | pending |
| 2026-11-25 | M12 | `website/themes/thewaywardmelody-v2/layouts/single.html` | `Click arrows/swipe to scroll through all images. Click an image to enlarge it.` | `Use the arrows, the arrow keys or a swipe to browse all media. Open an image to enlarge it.` | Describe the keyboard path the gallery now has. | pending |
| 2026-11-25 | M12 | `website/themes/thewaywardmelody-v2/layouts/single.html` | — (image click only) | `Enlarge image` | Real button so the lightbox is reachable by keyboard; the stage is a group, not a control. | pending |
| 2026-11-25 | M12 | `website/themes/thewaywardmelody-v2/layouts/_partials/products/product-button-list.html` | `Oh no! Your browser has JavaScript disabled. This webshop needs it to function properly!` | adds `You can still send us an email to order.` | Give no-JS visitors a real way to order instead of a dead end. | pending |
| 2026-11-25 | M12 | `website/themes/thewaywardmelody-v2/layouts/search/single.html` | — (no fallback) | `Search needs JavaScript. You can still browse the curriculum or read the library.` | Pagefind requires JavaScript; the search page now says so and links to static alternatives. | pending |

#### M10 new-page drafts (full visible text)

The Q&A sections below now render as `section-foldable` blocks; the wording is unchanged.

**`/info/for-teachers/` — For Teachers: Classroom Resources**

```markdown
Everything here is made to be used in a real classroom: printable lesson material, quizzes, puzzles and escape rooms. Pick a topic, print what you need, and teach it. Pay once; there is no subscription and no extra license to buy.

[Browse teaching resources] [Try a free resource]

## Who this is for

Classroom teachers, supply teachers, after-school clubs and anyone who teaches a group. The same resources also work for one student at a kitchen table; the group size changes how you use them, not what they teach.

## What you get

- Printable lesson material that practices one topic, mapped to a level and a subject.
- Quizzes, puzzles and escape rooms that revisit the same topic in a different way.
- Games for the end of a lesson, a rainy break or a whole afternoon.
- Age ranges on every product page, plus durations, group sizes and printing notes where they apply.

## How to start

1. Choose a level or a subject on the Curriculum page.
2. Open a topic and see what is available.
3. Try a free resource first if you want to check the quality.
4. Use the Helpful Hat if you want a ready-made selection for one topic.

## In the classroom

**Printing.** Most printable resources are PDFs. Print in grayscale to save ink, and check the page count before you print a class set. The printing tips explain the settings that save the most.

**Group size.** Quizzes and escape rooms are built for teams. Worksheets work for one student or a whole class.

**Time.** Short activities fit inside a lesson. Escape rooms are designed for one to two hours, and games can fill an afternoon.

**Setup.** Printable escape kits need printing, cutting and a little preparation. Digital kits need one device. The product page lists what each one needs.

**Reuse.** Print the same resource again for another class. You do not need a new license or a per-student fee.

## Printing, licenses and reuse

**Can I photocopy a resource for my class?**
Yes. Print or copy the material for your own class or group. You do not need a special license; the Teachers faction explains the usage rules in its own words.

**Can I use one resource with several classes?**
Yes. Print it again for the next group. There is no per-student fee.

**Do I need to buy a whole topic?**
No. Resources are sold on their own, and bundles group related ones together. The Helpful Hat can suggest a small set if you want a starting point.

## More for teachers

The Teachers faction is the catalogue: worksheets, busy books and lesson material. Quizmasters, Puzzlepages and Runaways have the quizzes, puzzles and escape rooms. If you are also supporting learning at home, the For Parents and Homeschoolers page covers the home side.
```

**`/info/for-parents/` — For Parents and Homeschoolers**

```markdown
Learning at home does not need a timetable, a subscription or a screen. Start with something your child is curious about, play it together, and follow the path from there.

[Start at Level 1] [Ask the Helpful Hat]

## Who this is for

Homeschooling parents, parents who want to support what school is doing, and families who want something better to do on a rainy afternoon. You do not need to be a teacher. Start with the age range on the product page, and check the preparation notes before you print.

## What you get

- A path through topics: first sounds, first numbers, shapes and stories, then further on.
- Stories and games that introduce a topic before the worksheets do.
- Low-prep printables for a quiet hour, and bigger games for a family afternoon.
- Clear age ranges on every product page, plus durations, group sizes and materials where they apply.

## How to start

1. Find the level that matches your child's age on the Curriculum page.
2. Pick one topic. Do not try to do everything at once.
3. Try a free resource before you buy.
4. Use the Helpful Hat for a ready-made plan for one topic.

## At home

**Printing.** A home printer is enough. Grayscale saves ink, and some resources can be used on a tablet or computer instead of printed. The printing tips cover the settings.

**Time.** A short activity can fill half an hour. A game or escape room can take an afternoon.

**Siblings.** Quizzes and escape rooms work with a group of mixed ages, and the parallel puzzles let everyone take part at their own level.

**Screens.** Many resources are print-only. The board games and printable escape kits are played away from a screen. The store also sells video games, so check the format on the product page.

## Questions parents ask

**Is this a full curriculum?**
No. It is a guide and a growing library of resources, not a complete programme with daily lesson plans and tests. Use it as a path or as a supplement to what you already do. The Curriculum page explains how the levels map to ages and school years.

**How much time per day?**
As much as fits your family. One short activity is enough to practice a topic; a game or escape room is a whole-afternoon thing. The store does not prescribe a schedule.

**Do I need to buy everything?**
No. Start with one topic and one resource. The free resources are there to try before you buy, and older products become free over time.

**What if my child is ahead or behind?**
Use the level as a starting point, not a rule. The Curriculum page maps levels to ages and school years, and you can move up or down by topic.

## More for parents

The Curriculum is the map. The Helpful Hat builds a small plan for one topic. The Library has articles about learning, printing and how the resources are made. If you teach a class as well, the For Teachers page covers the classroom side.
```

### M13 — Store, physical goods and bundles

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-25 | M13 | `website/themes/thewaywardmelody-v2/layouts/single.html` | `Ships to: EU, NA` | `Ships to: Europe, North America` | Shipping zones read as names, not frontmatter codes. `commerce-review.md` §1.3. | pending |
| 2026-11-25 | M13 | `website/themes/thewaywardmelody-v2/assets/js/variant-picker.ts` | `only ships to EU, NA.` | `only ships to Europe, North America.` | Same readable zone names in the variant shipping note. | pending |
| 2026-11-25 | M13 | `website/themes/thewaywardmelody-v2/layouts/section.html` | `Add Bundle to Cart (€45.00)` | `Add Bundle to Cart (from €45.00)` when the bundle's variants differ in price | The bundle is bought as its individual products, so its total is now a real minimum taken from variant prices. | pending |
| 2026-11-25 | M13 | `website/themes/thewaywardmelody-v2/layouts/_partials/products/product-summary.html` | `(Visit page to pick a variant.)` on a bundle card | `PICK YOUR VARIANT`, the variant names and `Add To Cart (€…)` (existing product-page labels, reused) | Bundle pages can now add variant products; the old note made them look unavailable inside a bundle. | markup-only |

### M15 — Localization (English and Dutch)

Every Dutch sentence below is an agent draft. Nothing here is approved yet. The full strings live in `website/i18n/nl.toml` and the two Dutch content files; the owner can edit them in place and change **Approved by** to `owner`.

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-25 | M15 | `website/i18n/en.toml` | English strings hard-coded across the V2 shell | the same strings, extracted verbatim into i18n keys (the brand link's aria-label now reads `The Wayward Melody — Home`) | Behaviour-neutral extraction so the shell can speak Dutch. Visible wording unchanged. | markup-only |
| 2026-11-25 | M15 | `website/i18n/nl.toml` | — | Dutch navigation, footer, store notice, cart/account, theme and language switches, breadcrumbs, pagination, search page, language names and home strings (full draft in the file) | Dutch shell for `/nl/`. Proper names stay untranslated. | pending |
| 2026-11-25 | M15 | `website/content/_index.nl.md` | — | `Deze Nederlandse editie is bewust klein. ...` (three paragraphs explaining what is translated and what is not) | The Dutch home must be honest about the partial edition. | pending |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/home.nl.html` | — | `Spelend leren, stap voor stap.`<br>`Spellen die lesgeven`<br>`Een leerplan van spellen, verhalen, puzzels en quests`<br>`Leermateriaal voor leerkrachten en thuisonderwijzers, plus spellen en verhalen voor nieuwsgierige kinderen. Kies een onderwerp, volg het pad en leer spelend.`<br>`Vind je eerste les`<br>`Probeer gratis materiaal`<br>`Verder in de winkel`<br>`De rest van de winkel is Engelstalig. Deze pagina's zijn een goed begin:`<br>`Het leerplan` / `Gratis materiaal` / `De bibliotheek` / `Contact` | Dutch hero and onward links, mirroring the approved English home where it applies. | pending |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/header.html` | — | language switch: visible `Nederlands` / `English`; accessible names `Switch to Dutch` / `Schakel naar Engels` | The switch must always be reachable; the endonym is the visible label, the accessible name is in the page language. | pending |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/single.html` | — | `This resource is in Dutch.` (and the equivalent on a Dutch page) | A product page language and a resource language are different; Dutch buyers must see what language the material is in. | pending |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/search/single.html` | — | `The catalogue is in English, so the results are in English.` (Dutch search page only) | The Dutch search page must not imply that the catalogue is translated. | pending |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/footer.html` | — | — | The owner's footer verse and promise list stay in English on every language, marked `lang="en"`; the surrounding headings are translated. Owner copy is not translated. | markup-only |

## M15 — Dutch shell completion and main pages (2026-11-25)

The owner instructed that the Dutch shell be finished first and that every missing main page be translated. The shell extraction below is behaviour-neutral in English; every Dutch value is a draft. The Dutch content rows describe the full page draft in each file. All Dutch rows remain `pending` until the owner reads them.

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-25 | M15 | `website/i18n/en.toml` | product, gallery, 404, curriculum, free-resources and Helpful Hat strings hard-coded in templates | the same English strings in i18n keys; visible wording unchanged | Behaviour-neutral extraction so a Dutch page can be fully Dutch. | markup-only |
| 2026-11-25 | M15 | `website/i18n/nl.toml` | — | Dutch product page, gallery, lightbox, 404, curriculum, curriculum navigation, free-resources and Helpful Hat strings (full draft in the file) | Dutch shell for the product, error, curriculum and resource pages. | pending |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/single.html` | literal product labels, gallery controls, promises, headings and empty states | i18n lookups; English wording and markup order unchanged | Finish the shell before adding Dutch pages. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/_partials/products/product-details.html` | literal foldable headings, table headers, subject/faction/charm/spell sentences and external-link copy | i18n lookups; English wording unchanged | Product page shell. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/_partials/products/product-summary.html` | `LEVEL`, `Explore "…"`, variant/unavailable notes, language line and image alt | i18n lookups; English wording unchanged | Product card shell. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/_partials/products/product-summary-small.html` | `LEVEL` label | i18n lookup; English wording unchanged | Product card shell. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/_partials/products/product-button-list.html` | no-JS note, variant label and unavailable note | i18n lookups; English wording unchanged | Buy-box shell. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/_shortcodes/image-carousel.html` | gallery labels, hint and thumbnail labels | i18n lookups and `data-label-*` attributes; English wording unchanged | Content gallery shell. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/404.html` | `Page not found`, the recovery sentence and five link labels | i18n lookups; English wording unchanged | 404 shell. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/curriculum/single.html` | `The path`, `Six levels`, the Helpful Hat pointer, `Ages:` and the illustration placeholder | i18n lookups; English wording unchanged | Curriculum shell. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/_partials/navigation/curriculum-navigation-block.html` | `Ready for the next step?`, navigation explanation, empty states and `Try another approach?` | i18n lookups; English wording unchanged | Product curriculum block shell. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/free-resources/single.html` | section headings, ledes, direct-link note, list labels and external-site descriptions | i18n lookups; English wording unchanged | Free-resources shell. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/layouts/the-helpful-hat/single.html` | intro, instructions, form labels, empty state and no-JS fallback | i18n lookups and `data-label-*` attributes; English wording unchanged | Helpful Hat shell. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/assets/js/helpful-hat.ts` | hard-coded no-results, no-match, note and reshuffle strings | strings read from the results element's `data-label-*` attributes, with the old English as fallback | Make the Hat answer in the page language. | markup-only |
| 2026-11-25 | M15 | `website/themes/thewaywardmelody-v2/assets/js/product-media.ts` | hard-coded Image/Video/Audio, `of`, lightbox and keyboard-hint labels | labels read from the gallery's `data-label-*` attributes, with the old English as fallback | Make the gallery speak the page language. | markup-only |
| 2026-11-25 | M15 | `website/content/info/_index.nl.md` | — | `Een verzameling informatiepagina's over deze winkel ...` | Dutch Info hub. | pending |
| 2026-11-25 | M15 | `website/content/info/for-teachers/index.nl.md` | — | full Dutch translation of the For Teachers page (draft in the file) | Owner requested the missing main pages. | pending |
| 2026-11-25 | M15 | `website/content/info/for-parents/index.nl.md` | — | full Dutch translation of the For Parents page (draft in the file) | Owner requested the missing main pages. | pending |
| 2026-11-25 | M15 | `website/content/info/contact/index.nl.md` | — | full Dutch translation of the contact page (draft in the file) | Owner requested the missing main pages. | pending |
| 2026-11-25 | M15 | `website/content/info/faq/index.nl.md` | — | full Dutch translation of the FAQ, including all question and answer headings (draft in the file) | Owner requested the missing main pages. | pending |
| 2026-11-25 | M15 | `website/content/info/about/index.nl.md` | — | full Dutch translation of the About page, including the prologue and shared-universe list (draft in the file) | Owner requested the missing main pages. | pending |
| 2026-11-25 | M15 | `website/content/info/philosophy/index.nl.md` | — | full Dutch translation of the Philosophy page (draft in the file) | Owner requested the missing main pages. | pending |
| 2026-11-25 | M15 | `website/content/info/curriculum/index.nl.md` | — | full Dutch translation of the Curriculum page prose; level names and topic labels stay English (draft in the file) | Owner requested the missing main pages. | pending |
| 2026-11-25 | M15 | `website/content/info/free-resources/index.nl.md` | — | full Dutch translation of the Free Resources page prose (draft in the file) | Owner requested the missing main pages. | pending |
| 2026-11-25 | M15 | `website/content/info/the-helpful-hat/index.nl.md` | — | Dutch title, description and banner title for the Helpful Hat page | Owner requested the missing main pages. | pending |
| 2026-11-25 | M15 | `website/content/info/library/_index.nl.md` | — | Dutch Library landing page, with a note that the articles themselves are English | Owner requested the missing main pages. | pending |
| 2026-11-25 | M15 | `website/content/_index.nl.md` | `Het leerplan, de bibliotheek en de productpagina's blijven voorlopig in het Engels` and a two-page description of the edition | a list of the eleven Dutch info pages, plus the accurate note that products, product cards and library articles remain English | The earlier home described an edition that no longer matched the shipped pages. | pending |
| 2026-11-25 | M15 | `website/i18n/nl.toml`, `website/i18n/en.toml` | `De rest van de winkel is Engelstalig` / `The rest of the store is in English`; `De catalogus is Engelstalig, dus de resultaten zijn in het Engels` | `De producten en de bibliotheekartikelen zijn voorlopig Engelstalig ...`; `De catalogus en de meeste artikelen zijn Engelstalig; je kunt in het Nederlands zoeken ...` | The Dutch home and the Dutch search page must not claim that no Dutch content exists. | pending |

| 2026-11-26 | Owner request | `website/i18n/en.toml` | — | `A Wizard's Favorites`, `Charms`, `Popular Topics`, and the V1 quick-links sentence | Restored verbatim from the V1 footer at the owner's request. | n/a (owner copy) |
| 2026-11-26 | Owner request | `website/i18n/nl.toml` | — | Dutch drafts for the restored footer: `Favorieten van een wizard`, `Charms`, `Populaire onderwerpen`, the favourites intro and the quick-links sentence | The owner asked for the restored V1 footer elements to be localized. | pending |
| 2026-11-26 | Owner request | `website/i18n/en.toml` | — | `You can read all our articles in the Library.` | Restored the V1 favourites lead-in with the block. | n/a (owner copy) |

## Review checklist

- [ ] Every visible change has a row, including the M13 zone names and bundle total label.
- [ ] M06 home copy (eight rows above) is reviewed or replaced before launch.
- [x] M10 key-page titles and descriptions are approved (owner, 2026-11-24).
- [ ] M10 audience-page copy and footer labels are approved or replaced before launch.
- [ ] The after text matches the file.
- [ ] The owner has approved every agent-written row.
- [ ] No product verse is changed.
- [ ] No fake reviews/claims were introduced.
- [ ] Placeholders are registered separately.
- [ ] Rows for reverted changes are removed or marked reverted.

### Catalogue page (owner request, 2026-11-26)

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-26 | — (owner request) | `website/content/catalogue/index.md` | — (new page) | Page title `Catalogue`<br>Meta title `Catalogue — Every Product in One Place`<br>Meta description `Browse every resource in The Wayward Melody: filter by age, subject, product type, level or price, or sort the whole catalogue.`<br>Intro: `Every resource in the store, in one place. Narrow it down by age, subject, product type, level or price. Looking for something by name instead? Search the store.` | The catalogue needs a visible heading and one honest sentence explaining what the page does; the link points at the existing search page. | pending |
| 2026-11-26 | — (owner request) | `website/i18n/en.toml`, `website/i18n/nl.toml` | — | `Catalogue` / `Catalogus`<br>`Filters` / `Filters`<br>`Clear all` / `Alles wissen`<br>`Skip to the products` / `Naar de producten`<br>`Sort by` / `Sorteer op`<br>`Curriculum` / `Leerplan`<br>`Price: low to high` / `Prijs: laag naar hoog`<br>`Price: high to low` / `Prijs: hoog naar laag`<br>`Age: youngest first` / `Leeftijd: jongst eerst`<br>`Newest` / `Nieuwste`<br>`product` / `product`, `products` / `producten`<br>`Nothing in the catalogue matches that combination.` / `Niets in de catalogus komt overeen met deze combinatie.`<br>`All products are shown below. Filtering and sorting need JavaScript.` / `Alle producten staan hieronder. Filteren en sorteren vereisen JavaScript.`<br>`Age`, `Subject`, `Product type`, `Level`, `Price`, `Faction` / `Leeftijd`, `Vak`, `Producttype`, `Niveau`, `Prijs`, `Factie`<br>`Ages 2–5`, `Ages 6–8`, `Ages 9–11`, `Ages 12 and up` / `Leeftijd 2–5`, `Leeftijd 6–8`, `Leeftijd 9–11`, `Leeftijd 12+`<br>`Free`, `€1–€9.99`, `€10–€19.99`, `€20 and up` / `Gratis`, `€1–€9,99`, `€10–€19,99`, `€20 en meer` | Screen-reader and visible labels for the new catalogue rail, its result count, its empty state and its no-JS note. Dutch is a draft; the page is English-only for now. | pending |
| 2026-11-26 | — (owner request) | `website/data/navigation.toml` | — (no catalogue link) | Footer Store group: `Catalogue`, icon `metadata-icon-categories` | The page needs one discoverable entry; the header is left unchanged. | pending |

### Catalogue follow-up (owner request, 2026-11-26)

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-26 | — (owner request) | `website/i18n/en.toml`, `website/i18n/nl.toml` | — | `Format` / `Formaat`<br>`Bundle` / `Bundel`<br>`Load more products` / `Meer producten laden` | The Format facet returns now that physical products are planned, and the catalogue reveals results in batches. "Digital" and "Physical" reuse the existing product labels. | pending |
| 2026-11-26 | — (owner request) | `website/data/navigation.toml` | Catalogue in the footer only | The same `Catalogue` label in the header's primary list | The owner asked for the catalogue in the header Menu as well; the label is reused, not rewritten. | pending |

### Product page and card polish (owner request, 2026-11-26)

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-26 | — (owner request) | `website/i18n/en.toml`, `website/i18n/nl.toml` | — | `Lv{{ . }}` / `Niv{{ . }}` | The product-card band must stay on one line on narrow cards; the level is abbreviated, not the subject or Faction. | pending |
| 2026-11-26 | — (owner request) | `website/i18n/en.toml` | `Use the buttons to navigate to the next or previous Spell. It selects a product of the same type if possible. Otherwise it brings you to the overview page.` | `Use the two links below to move to the next or previous Spell. Where possible the link opens a resource from the same Faction; otherwise it opens that Spell's overview.` | The pager is a panel with two link cards, not a pair of buttons; the explanation now names the Faction rule the helper actually uses. | pending |
| 2026-11-26 | — (owner request) | `website/i18n/en.toml`, `website/i18n/nl.toml` | — | `Previous topic` / `Next topic`; `Vorig onderwerp` / `Volgend onderwerp` | Each pager destination needs a direction label, so the Spell name is not the only clue to what the link does. | pending |
| 2026-11-26 | — (owner request) | `website/themes/thewaywardmelody-v2/layouts/single.html` | raw `explorers` and `rhyme-and-alliteration` slugs in the level band | `Level 1 · Language · Explorers · Rhyme & Alliteration` from the taxonomy, section and spell data | The band is a visible page label; slugs were leaking into it. Wording reuses existing names only. | markup-only |
| 2026-12-28 | P1-07 (D02) | `website/content/info/faq/index.md` | `For orders with _Physical Goods_, there's a **minimum** total order cost of **€35**. If below that, "shipping fees" will simply make up the exact difference. _Digital goods_, of course, have **no** such minimum cost.` | `There's a **minimum** total order cost of **€10**. A basket with only free products is always allowed. [Why there's a minimum order](https://checkoutearth.com/principles/why-a-minimum-order/).` | The new shop has one minimum for every order and no filler fees. | pending |
| 2026-12-28 | P1-07 (D02) | `website/content/info/faq/index.md` | `As stated above, the "shipping fees" for orders below €35 are merely the simplest way to enforce a minimum checkout price.` | removed | The fee no longer exists. | pending |
| 2026-12-28 | P1-07 (D02) | `website/content/info/faq/index.nl.md` | `Voor bestellingen met _fysieke producten_ geldt een **minimum** totaalbedrag van **€35**. Zit je daaronder, dan vullen "verzendkosten" precies het verschil aan. _Digitale producten_ hebben uiteraard **geen** minimumbedrag.` | `Er geldt een **minimum** totaalbedrag van **€10** per bestelling. Een mandje met alleen gratis producten mag altijd. [Waarom er een minimumbedrag is (in het Engels)](https://checkoutearth.com/principles/why-a-minimum-order/).` | As above. | pending |
| 2026-12-28 | P1-07 (D02) | `website/content/info/faq/index.nl.md` | `Zoals hierboven gezegd zijn de "verzendkosten" voor bestellingen onder €35 slechts de eenvoudigste manier om een minimumprijs af te dwingen.` | removed | As above. | pending |
| 2026-12-29 | P3-16 (D16) | `website/i18n/en.toml`, `website/i18n/nl.toml` | `No AI was used in the creation of this product.`<br>`AI was used as a tool in parts of the creation process.`<br>`Some assets were created with AI assistance.` | `Made without AI`, `Light/Medium/Heavy AI use`, the part names, `reworked by hand`, and their Dutch forms | The label names the level and the parts AI made. | pending |
