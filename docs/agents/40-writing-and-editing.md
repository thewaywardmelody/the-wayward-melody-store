# Writing & Editing

How to change visible text without damaging the owner's voice or wasting their time.

[VOICE.md](../../VOICE.md) is the style guide. This document is the process.

## 1. Permission gates

### You may edit without asking

- A broken link, a wrong URL, a typo in a URL.
- A heading level that breaks the document structure (e.g. h4 after h2) when the wording does not change.
- Markup/wrapping that does not change the visible words (e.g. wrapping a paragraph in a component).
- A code block, an example, an alt text that you are adding for a new image.
- Your own plan/agent docs.

### You must ask before

- Rewriting, shortening, "improving", re-toning or translating any owner-written sentence.
- Adding a new product description, poem, FAQ answer, philosophy paragraph, About paragraph or category intro.
- Removing a section that contains owner copy (even if it is duplicated elsewhere).
- Changing a title, product name, character name, Faction/Charm/Spell name or proper noun.
- Changing legal/policy text (privacy, terms, refunds, shipping, taxes).
- Adding a claim, statistic, testimonial, award, date or number.
- Changing the store's open/closed message.
- Adding a new public page.

If the change is structural but the wording stays the same, log it. If the wording changes, get permission.

## 2. What counts as prose

Visible public text, including:

- headings, paragraphs, lists, quotes, captions;
- product titles, verse descriptions, contents;
- FAQ questions/answers;
- metadata labels that read like sentences;
- button labels and microcopy;
- alt text for meaningful images;
- meta titles/descriptions;
- error/empty-state messages;
- the store notice and footer copy.

Not prose (but still check): code comments, variable names, internal docs, the plan itself.

## 3. Product descriptions are verse

- Do not write or rewrite product verse.
- Do not "fix" a rhyme, line break, grammar or odd word.
- Do not replace verse with marketing prose for SEO.
- A plain meta description is allowed (M09), but the visible verse stays.
- If a new product needs verse, stop and ask the owner.

## 4. Placeholders

Use the exact forms:

```
[[OWNER: what is needed, and why]]
[[IMAGE: id | short brief | dimensions, format, transparency]]
```

Rules:

- Never ship a placeholder to production.
- Render a neutral placeholder in development: a dashed box with the label, reserved dimensions, `alt=""` until the real asset exists.
- Never use AI-generated art or stock photos as a final character/crest/brand asset.
- Register every placeholder in [docs/qa/launch-signoff.md](../qa/launch-signoff.md): ID, location, brief, size, status.
- Add a build-time grep/check before launch (`[[OWNER` / `[[IMAGE` must not appear in `public/`).

## 5. Prose change log

Every visible change goes in [docs/editorial/prose-log.md](../editorial/prose-log.md):

| Date | Milestone | File | Before | After | Reason | Approved by |
| --- | --- | --- | --- | --- | --- | --- |

- For a new paragraph, put "—" in Before and the full draft in After.
- For a removal, put the removed text in Before and "removed (moved to …)" in After.
- For owner-written copy, write "owner" in Approved by.
- For agent drafts, write "pending" until the owner approves; do not mark a page done while it is pending.
- Keep the log in sync with the file; do not log changes you did not make.

## 6. SEO copy

- Title 50–60 characters; description 140–160; one primary term, naturally.
- Write for a human first. If it sounds like a keyword list, rewrite it.
- Do not use the verse as a meta description; write a plain sentence.
- Do not invent claims to include a keyword.
- Mark new descriptions `[[OWNER REVIEW]]` and log them.
- The H1 is a real heading, not a slogan-only string.
- Internal link text describes the destination.

## 7. Reviews, ratings and social proof

- Do not invent testimonials, names, ratings, numbers, awards or "as seen in" logos.
- The current home-page "Radiant Reviews" are parody. They must not be marked up as reviews. Default: remove them and use the promise section; if the owner keeps them, label them as fictional.
- Use real quotes only with permission, and include the person's name/role as approved.
- No countdowns, stock counters, "only X left", fake scarcity.
- The owner's real story, guarantees, free-resource policy and devlogs are the proof.

## 8. Claims and facts

Before writing a number or claim, ask:

- Is it true for every product/page it covers?
- Is it verifiable?
- Does the owner approve it?
- Will it still be true next year?

If not, remove it or replace it with a concrete, limited statement.

Banned: "world's first", "revolutionary", "proven to", "90% of children", "the best", "unlimited", "instant" (unless literally true), "free" (when it is built into the price), "no risk" (when there is a no-refund policy).

## 9. Microcopy

- Buttons: verbs, specific. "Add to cart", "Browse the curriculum", "Ask the Helpful Hat".
- Empty states: what to do next.
- Errors: blame-free, specific, next step.
- Loading: short and honest. No "summoning" unless the owner wrote it.
- Prices/tax/shipping: plain and accurate.
- Do not use "Submit", "Click here", "Learn more" when a specific label is possible.
- Do not use emoji in prose; the checkmark lists are UI icons, not sentences.

## 10. Review workflow

1. Read the whole page, not just the sentence.
2. Check the voice test in VOICE.md §13.
3. Check facts, links, names, prices, dates.
4. Check the prose log entry.
5. If the change is agent-written, mark it `[[OWNER REVIEW]]` and list it in the handoff.
6. If the owner edits it, update the log with "owner".
7. If a placeholder remains, the page is not done.

## 11. Do / Don't

| Do | Don't |
| --- | --- |
| Reuse the owner's existing lines | Rewrite a paragraph because you prefer it |
| Lead with the concrete thing | Open with "In today's world…" |
| Say "you" and "we" | Say "users" and "solutions" |
| Name the trade-off | Hide it in small print |
| Use one clear CTA | Stack five slogans |
| Keep the magic as seasoning | Replace information with metaphor |
| Mark new copy for review | Ship it as final |
| Log every change | Rely on memory |

## 12. Final checklist

- [ ] Permission obtained for every wording change.
- [ ] Product verse untouched.
- [ ] No fake reviews/claims/numbers.
- [ ] Placeholders marked and registered.
- [ ] Prose log complete.
- [ ] Meta title/description unique and human.
- [ ] Read aloud: sounds like Tiamo, not a brand.
- [ ] No banned hype words.
- [ ] Owner has reviewed agent-written copy.
