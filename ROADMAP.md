# Roadmap

This project (The Wayward Melody) is an (educational) online store. It has loads of products, lots of features, great theming ... but many things are missing or unfinished.

Let's fix that and bring the website to glory.

## What I Want From You

* Create a plan with individual milestone files to do everything that needs to be done. (Bring the website to "version 2").
* Create a `shared-contract.md` file containing rules about the project architecture, coding style, dos and donts, and other things all milestones must adhere to.
* Change this ROADMAP.md to be just a single "table of contents" linking to all the individual milestones, as well as the shared contract.
* Create a short `AGENTS.md` that is also just a master file / "table of contents" linking to several docs detailing how AGENTS should work in this project.

The final plan should be specific and detailed enough that I can hand it to any dumb developer and they will implement it perfectly from start to finish.


## Ground Rules

* You are allowed to _read_ what's in `/products/`, but NEVER touch, change, delete, or otherwise modify ANY of it.
* Request explicit permission before introducing more dependencies or frameworks within the system.
  * Tech stack is: Hugo, plain HTML/CSS/TS, Snipcart for ecommerce.
* Request explicit permission before touching ANY of my writing on the (public) website.
  * If you do write any prose yourself, clearly give me a list of all the "placeholders" you added so that I can write something myself there later.
  * If you do write any prose yourself, use **my voice**. The webshop itself contains literally 100,000s of words in my specific voice. A human, warm, succint, professional writer's voice. I am not trying to sound cool, I do not turn everything into a slogan, I am not trying to market every single thing. Use MY VOICE and MY WRITING STYLE at all times.
* Pick up on the style/design of the website and put it into `STYLES.md` as an enforced style guide. The set of CSS tokens, how it works, how CSS classes work in "utility" (TAilwind-esque) style, etcetera.
  * The `design` folder contains icons, sketches, old design work.
  * I especially want to direct your focus to `webshop-characters`: these should become recurring characters all over the website, slotting in seamlessly, as a recognizable "brand" (for both kids and adults).

## Open Questions

* Should we introduce a front-end UI stack like Svelte or SolidJS 2? The website is currently quite simple, but I've already hit the limits of pure raw HTML/CSS/TS several times, and the webshop will only grow.
* Should we revamp the design? I like lots of it. We should definitely keep the unique color coding per category, all the icons, the core and soul of the design. But some parts could be more open, more fantastical, more fitting. It should more clearly position itself as a cozy magical EDUCATIONAL store that teachers, students, and homeschooling parents can easily find and use. 
  * At the very least, we should use `design/version-2-refresh/astral-flourish.woff2` as the heading font instead of Gloria.
  * Easy examples are other websites with a cozy magical theme, like https://harrypotter.com, https://discworld.com
  * Or websites from fantasy novel authors, like https://authorhollyrenee.com or https://sethring.com
  * Mixed with typical educational store designs, something round and friendly and somewhat neutral like https://missjacobslittlelearners.com or https://teacherspayteachers.com
  * I also included reference images for INSPIRATION in `/private/inspiration-and-references/`. (Though these are incredibly busy and bunched-up, our design should be more elegant, minimalist and stylish, solid color, characteristic and bold)
  * If you need any images from me, tell me. SVG is fine in some places, but incredibly ugly and ill-fitted for bigger illustrations or more involved design. Add a placeholder image and output a summary of what SHOULD be there, so I will create that image/illustration for you.
  * **Make this new design a new theme.** Build it as a new Hugo theme, copying whatever you need/want to keep from the old theme, starting afresh otherwise. This means we don't destroy the old theme and can switch only when the new theme is ready.

The file `todo-v1-to-v2.md` also contains lots of thoughts about things that could be improved on the website, things that are missing, worries, feature ideas, etcetera. But it's all jumbled up so you'll have to look at it and thread it into the overall plan yourself. A lot of it is very useful and still a wishlist, but some can not be done by you (only a human), and some isn't directly related to the website (but only to its `/products`)

## Priority Tasks

### NEW FEATURE: Beautiful Music Sheet Headers

Currently, the website has big banners behind all the headers. They show dreamy landscapes with a swirling sheet music line going through it (most of the times).

I dislike these for a few reasons: 

* The code for banners (+selecting random background) is ugly and brittle.
* These are AI-generated, not consistent in style, and it shows.
* They take up too much space and we can do better.

I have a much better idea.

* Write a tiny library/framework/tool for creating banners on the fly. It uses SVG and simple HTML/CSS/TypeScript where needed.
* The tool randomly generates a flowy/wavy sheet music line/staff from left to right on the page. Full bleed. It _animates_ quickly the first time that header comes into view, from left to right, with some organic variation.
* It also randomly generates NOTES to sit on those music lines.
  * These are slightly delayed, following the growth of the line they'll sit on. (So they don't appear/float before there's a line there at all.)
  * They are varied: several different types of notes and displays, some singular, some connected, and so forth.
  * They have a nice lively animation for popping into the world and lightly bouncing until resting in place.
  * This is, also just plain SVG of course.
* A section in the middle should be left more empty / more subdued, because that's where the actual banner HEADER (text) will sit. It should not be fighting with music notes behind/on top of it.
* The nice thing about this is that the entire music staff can be styled dynamically. It can follow the theme/accent on the current page, so it always looks good and matches.
  * Accessibility: if someone has prefers-reduced-motion, then don't animate these but just make them appear fully the first time.

After creating this tool, use it everywhere we currently have banners. Make this a reusable partial or quick link so it works everywhere without boilerplate.

Once that change has happened, all the AI banners and their old code can _go_.

### IMPROVE: Performance

My hardware is terrible and my time is precious. At the same time, the webshop is _big_ and only getting _bigger_. 

Aggressively Find ways to optimize the build speed of the website, and the loading speed, and minimize the final size.

### NEW FEATURE: Way, way better home page and SEO/marketing

Do a pass over the entire website and find all ways to improve the SEO, GEO, findability, marketability, and marketing in general.

* You are allowed to add text, or change existing text for this (if the change is small), but use MY VOICE and MY WRITING STYLE (as instructed). And summarize what you changed so I can check.

The home page is the biggest issue, but there might be more issues with navigation and UI/UX.

The home page should be much more bold, and inviting, and mysterious, and completely feel like entering a magical world. At the same time, it should immediately communicate our value proposition and unique selling points. From the moment a teacher/parent/student lands here, they know this is the right place, and the more they scroll down the home page, the more they already love it and want to step further into this amazing world.

This includes simple interactivity and animations on the home page. Make it sparkle and shine, make it feel like stepping into a fantastical world of magic and learning, make everything playfully interactive in minor ways.

(Example: that "SVG sheet music" tool I described above, could make the notes bounce/jiggle a bit if your mouse hovers over them. And if you click a note? You obviously hear the note :p)

