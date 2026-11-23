# ADR 0003 — Approved character cast and roles

- **Status:** Accepted
- **Date:** 2026-11-23
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M01 (implemented in M05)
- **Related:** [M05](../../roadmap/milestone-05-characters.md#3-the-cast), [placeholders](../placeholders.md), [baseline](../audit/baseline-2026-11-23.md)

## Context

Eight characters already exist as transparent WebP art in `design/webshop-characters/`. They are consistent in style but unused by the site, which currently relies on 82 AI-generated banner images. M05 needs approved names and roles before it can build a registry, a partial and placements; writing lore or dialogue before that approval would risk rework.

M05 proposed the cast in its §3. M01 is the owner gate for D3.

## Decision

Approve the eight proposed names and roles:

| Character | Role | Natural placements |
| --- | --- | --- |
| Professor Panda | Headmaster / welcome | Home hero, About |
| Wisdom Witch | Guide / advice | Helpful Hat, Philosophy, search empty state |
| Professor Parrot | Language and stories | Language subject pages, library reading paths |
| Professor Penguin | Science and mathematics | Science/mathematics subject pages, curriculum |
| Activipaca | Activities and energy | Free Resources, activity aids |
| Game Giraffe | Games and fair play | Gamiverses, game rules, 404 |
| Testceratops | Quizzes and practice | Quizmasters, quiz pages, library updates |
| Redmark Panda | Feedback and corrections | Devlogs, updates, contact |

Rules that follow from this decision:

- No character takes a role that contradicts their visual.
- No two characters share a role.
- No lore, dialogue, species facts or backstory is written until the owner supplies it.
- Characters are not used to imply endorsement of products they did not appear in.
- The art itself is not recoloured, cropped or regenerated.

## Consequences

### Positive

- M05 can build `website/data/characters.toml`, the character partial and placements without guessing.
- The cast becomes a recognizable brand system instead of unused art.
- Roles map cleanly onto the existing Factions and page types.

### Negative / costs

- The names and roles become part of the brand; renaming later touches the registry, alt text and any captions.
- Some placements will need owner-written captions, which are still placeholders.

### Risks

- Overuse could turn the cast into clip-art noise; M05 defines discipline and placement rules.
- A character may not have the right pose for a placement; missing poses stay placeholders rather than AI replacements.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Keep the art, drop the names | Loses the branding benefit and makes alt text and captions vague. |
| Defer naming to M05 | Blocks M05's registry and placements; the proposal was already concrete enough to decide. |
| Commission new art | Out of scope; the existing art is consistent and owned. |

## Rollback

Names and roles live in one data file and in alt text. A rename is a data edit plus a search for the old name; no URL, product ID or taxonomy depends on a character name. Art files are copied, never modified in `design/`.

## Implementation notes

- M05 creates `website/data/characters.toml` with the eight entries and the keys listed in M05 §5.
- File names: `professor_panda.webp`, `wisdom_witch.webp`, `professor_parrot.webp`, `professor_penguin.webp`, `activipaca.webp`, `game_giraffe.webp`, `testceratops.webp`, `redmark_panda.webp`.
- Alt text describes the character, not "image of".
- Captions remain empty until the owner writes them; register any needed pose in `docs/placeholders.md`.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-23
- Notes: Approved the proposed cast as written in M05.
