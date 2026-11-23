# ADR 0001 — Vanilla TypeScript and native Web Components for V2

- **Status:** Accepted
- **Date:** 2026-11-23
- **Decision owner:** Tiamo Pastoor
- **Milestone:** M01 (unblocks M02)
- **Related:** [M01 D1](../../roadmap/milestone-01-foundations.md#d1--frontend-stack), [shared contract §5.4](../../roadmap/shared-contract.md#54-typescript-and-javascript), [baseline](../audit/baseline-2026-11-23.md)

## Context

V2 keeps Hugo, plain HTML/SCSS/TypeScript and Snipcart. There is no application server, no Node installation on the owner's machine, and a hard rule against new dependencies (shared contract §2.3). Performance budgets are tight: 60 KB of JS on content pages, 90 KB on search/product pages.

The site needs only a handful of stateful widgets:

- the light/dark switch;
- the image carousel and variant picker on product pages;
- the Helpful Hat tool and search filters;
- the M04 staff banner.

Everything else is server-rendered content and navigation, which must work without JavaScript. The existing code is already vanilla TypeScript compiled by Hugo Pipes (`js.Build`), and the current bundle is 14.3 KB raw / 5.2 KB gzip.

## Decision

V2 uses **plain strict TypeScript plus native Web Components** for the few stateful widgets.

- One entry point, `website/themes/thewaywardmelody-v2/assets/js/index.ts`, calls widget initializers.
- Widgets read configuration from `data-*` attributes and are registered as custom elements only where local state is genuinely needed.
- No framework, no runtime dependency, no hydration, no client-side routing.
- Progressive enhancement: content and navigation are rendered by Hugo; JS adds filtering, carousels, banners and sound.
- TypeScript remains strict; `any` needs a one-line reason.

## Consequences

### Positive

- No new dependency, package manager file, lockfile or build tool.
- The existing Hugo Pipes pipeline keeps working unchanged.
- Runtime stays far below the JS budget.
- Every page remains readable and navigable without JS.
- Snipcart integration stays simple (no framework lifecycle to coordinate).
- Builds stay fast on the owner's hardware.

### Negative / costs

- Manual DOM, state and event cleanup; more code for complex interactions.
- No component-scoped styles or template compiler.
- Accessibility behaviour (focus return, ARIA state) must be hand-written and reviewed.
- Future contributors cannot rely on framework conventions.

### Risks

- The variant picker is the most complex widget; it must be simplified or split rather than allowed to grow.
- Custom elements can hide progressive-enhancement mistakes; each widget needs a no-JS check.
- If the interaction count grows substantially, this decision should be revisited rather than stretched.

## Alternatives considered

| Alternative | Why not |
| --- | --- |
| Svelte islands | Adds a compiler, a build dependency and Hugo integration work for a handful of widgets; conflicts with the no-dependency and no-Node constraints. |
| SolidJS islands | Same integration cost and dependency risk as Svelte, with a smaller ecosystem. |
| jQuery or a utility library | No benefit over native APIs; adds weight and a dependency. |
| Server-rendered only (no JS) | Loses the carousel, filters and Helpful Hat interactions that the store already relies on. |

## Rollback

Any single widget can be replaced in isolation without touching Hugo templates, because widgets communicate through `data-*` attributes and DOM events. If the site later needs a framework, write a new ADR superseding this one and migrate one widget at a time. No public URL or content model depends on this decision.

## Implementation notes

- Files: `website/themes/thewaywardmelody-v2/assets/js/index.ts` and one module per widget.
- Follow shared contract §5.4: named exports, `data-*` hooks, `textContent`/`createElement` instead of `innerHTML`, `localStorage` in `try/catch`, no network requests.
- M02 creates the entry point and the light/dark module; later milestones add widgets.
- Measure the bundle after each widget; the contract budget is the gate.

## Owner approval

- Approved by: Tiamo Pastoor
- Date: 2026-11-23
- Notes: Chose option A (vanilla TypeScript + Web Components) in the M01 decision session. Revisit only if the number of stateful widgets grows beyond what plain modules can carry comfortably.
