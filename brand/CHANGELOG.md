# Brand system changelog

## 1.10 — 2026-12-04 · The brand book catches up

`/brand-book/` still said "1.0 · September 2026" while the rules had moved
nine times. No new colour, size, radius or token. The book now carries what
1.1 to 1.9 decided, plus four rules that lived only in the social README or
in Ronny's notes.

- **A changelog on the page.** Chapter 01 lists what changed since 1.0 and
  where in the book it is. A rule that lands in this file gets a row there.
- **Paper or Ink on photographs** (1.5) is in chapters 04, 06 and 10. The
  book's own example broke it: a 55% eyebrow and an 80% line over a photo.
  Both are full Paper now.
- **The book's lists take the hairline dash** (1.8). Ten lists were still
  drawn with the browser's round marker.
- **Decks** (1.6, 1.7) have their rules in chapter 17, ahead of the
  PowerPoint template: full-strength type, the mark at 160 × 51px, two
  margins, the 96px cover, words first. **Still open:** `brand/deck/` was
  never rebuilt to those rules (its eyebrows are a grey step, `odd.mjs`
  `eyebrow()`); the chapter says so until it is.
- **Poster type** (1.9) is the third exception in chapter 07.
- **Social** in chapter 16 is the October model from `social/README.md`. The
  demo post used the band layout that was rejected in October; it is a
  photograph with its heading now.
- **Video** has a section in chapter 16, from `VIDEO.md`.
- **Forms** (1.3, 1.4) are in chapter 12.
- **Names.** ODDstudio and ODDagency are live pages, so they are no longer
  drawn as future products. ODDtheatre is listed as a name in use; it has no
  lockup file.
- **Written down for the first time** (all Ronny's, decided earlier):
  no solid box behind type in a video (16 Oct) and type centred on the
  frame's own centre (26 Oct), both now in `VIDEO.md` §2; a venue visual
  starts from a real photograph of that room (19 Oct), chapter 10; the
  social cover is the one place the site's warp is used off the site,
  guide §3.5.
- Guide §9 no longer says social type sits in a block beside the photograph.
  It points at the model in `social/README.md`, whose story clearance now
  reads 250px in both places (one line still said 320px).
- The invitation demo showed a doors time the site does not state. Gone.

## 1.9 — 2026-12-03 · Poster type, on one page

ODDtheatre's page was rebuilt to read as a club night's own site. One new
device came with it, and it is an exception, not a new rule.

- **Poster type** (`PosterWord.astro`): a word in Forta drawn as wide as the
  page and stretched tall, as a fitted graphic. It adds no type size; the
  five roles stand. `/oddtheatre` only, for a name or a short heading.
  `docs/design-system.md#typography`, exception 8.
- Nothing new in colour, radius or tokens. The rooms take their light from
  the existing accents as washes; on the photographs the type is Paper.

## 1.8 — 2026-10-13 · No bullet dot

Ronny's rule, for everything ODD designs: never the bullet "•".

- **Not as a glyph and not as a round CSS dot.** A list marker is the hairline
  dash (0.5rem × 1px, `--color-paper-40`); a meta separator is "·" or a line
  break. §3 and §12, and the same line in `VIDEO.md`, `social/README.md`,
  `AGENTS.md` and `docs/design-system.md`.
- `npm run check:identity` fails on the glyph in any tracked text file.
- The `odd-deck-design`, `odd-voice` and `ronny-voice` skills carry it.

## 1.7 — 2026-10-12 · Decks: the mark keeps its ratio, headers and footers go to the edges

Corrections to 1.6 after the second review of the City of Helsinki deck.

- **The mark is 3.15 : 1, never square.** 1.6 said "80px"; in an 80px square
  box the wordmark rendered as a 25px strip with its edges adrift. Now 160 ×
  51px bottom-right (72px from the right, 56px from the bottom), 240 × 76px
  top-right on cover and close. §8 and §12.
- **Two margins.** Eyebrow, footer and mark sit in the outer margin, 56px from
  the top and bottom edges; title and body keep the 128px content margin. §8.
- **Cover: 96px title, one sentence.** §8.
- The `odd-deck-design` skill carries the same numbers.

## 1.6 — 2026-10-09 · Decks: monochrome type and a mark that can be seen

Two rules added for decks, after the review of the City of Helsinki deck.
Nothing new in colour tokens, size or radius.

- **In a deck, type is Paper or Ink at full strength, everywhere.** Eyebrows,
  numerals, labels, source lines and credits included. No accent colour in
  text and no grey step; colour comes from the photographs. Trigger: Ember
  eyebrows and grey secondary lines that did not carry on screen. Written into
  §8 and §12.
- **The mark is 80px in the bottom-right corner** (72px from the right, 64px
  from the bottom) on every content slide, 150px top-right on cover and close.
  Trigger: a 48px mark 128px in from the corner that nobody noticed. §8.
- **Words first.** Decks are built with the `deck-editorial-director` skill
  before layout; the design rules now also live as the `odd-deck-design` skill
  in `~/.claude/skills`, which points back here.

## 1.5 — 2026-10-09 · Paper or Ink on photographs

One rule added. Nothing new in colour, size or radius.

- **On a photograph, only Paper or Ink.** Type, the mark, lockups, captions,
  credits and rules placed over a photo are Paper at full opacity (over a dark
  or scrimmed photo) or Ink (over a light one). No accent and no opacity step
  on a photo; the scrim stays Ink. Colour that carries meaning moves to a solid
  panel beside the photo. Written into §3, §4, §8, §9 and §12 of the guide and
  into the social README. Trigger: the City of Helsinki deck, where Ember
  eyebrows and grey credit lines sat on full-bleed photographs.
- **Still to check on the site**, listed and not changed here:
  `FullbleedVideoHero` (Paper 80/60 text and a Signal wash over film),
  `HeroCentered`, `ProgramGrid` and `NewsFilmstrip` (opacity steps and a Heat
  hover near scrimmed photographs).

## 1.4 — 2026-09-24 · The guided enquiry

The ODDspace booking form became a guided enquiry in a dialog. Nothing new in
colour, size or radius; three existing conventions were applied to new places.

- **A dialog is a floating surface.** The enquiry is a native `<dialog>`: full
  screen on phones, a centred Paper sheet from 720px with `--radius-panel`,
  `--shadow-panel` and the Ink scrim, like the newsletter popup.
- **Progress is five hairline segments** in the figure colour, filled up to
  the current step, with the step count in text beside the close button.
- **Choice cards** replace the room cells: still square hairline cells with an
  inside keyline when chosen, now with the room's photograph (square corners,
  4:3) and a "More about this room" disclosure marked with a round + that
  turns into a minus. The help levels use the same card without a photo.
- **The sticky ask** on the venue page is Ink on either ground, like the
  newsletter popup: a bar at the foot of the screen on phones, a floating
  panel from 720px.
- **Retired:** the floating missing-answers panel from 1.3. Each step is now
  checked when you press Next, so there is never a long list to float.

## 1.3 — 2026-09-24 · Choices and missing answers

The ODDspace booking form needed two things the system did not have yet.
Neither adds a colour, a size or a radius.

- **ChoiceChips** (`src/components/primitives/ChoiceChips.astro`): options as
  pills, backed by real radio buttons or checkboxes. Round is for what you
  touch, so a choice is a pill; selected, it takes the figure as a fill, the
  solid Pill's own inversion. Multi-select pills are marked by the fill
  alone (the tick was dropped the same day: a box inside a pill read as a
  second control).
- **Needs an answer:** Heat marks it, as it marks anything you touch. A
  keyline in the gutter, the label and the line in Heat, and a message, so
  colour is never the only signal. Heat is Amber on Paper (4.9:1) and Ember on
  Ink.
- **The missing-answers panel** is a floating surface, so it takes
  `--radius-panel` and `--shadow-panel`, on Ink on either ground, like the
  newsletter popup. It never blocks the page and moves above the cookie
  banner while that is open.
- Rooms to choose from are square hairline cells, the grid convention, with
  the selected one keylined inside the cell.

## 1.2 — 2026-09-21 · ODD on Instagram, second pass

`brand/social/` is now one set in one language: fifty-nine posts, five stories,
two carousels, two reel covers, six highlight covers, three planned editions of
the profile. The first-pass twenty were rebuilt in the signature or retired.

- **Everything is numbered 01–59 by family** (People, Evidence, Programme,
  Voice, Invitation, Place). The first pass mapped to the new numbers:
  01→12 · 02→11 · 03→34 · 04→26 · 05→17 · 06→47 · 07→57 · 08→16 · 09→09 · 10→19
  · 11→58 · 12→36 · 13→35 · 14→51 · 15→43 · 16→13 · 17→59 · 18→retired (the
  lockup lives in the highlight covers) · 19→07 · 20→45 · 21→13 · 22→02 · 23→37
  · 24→38 · 25→01 · 26→16 · 27→17 · 28→03 · 29→04 · 30→50 · 31→18 · 32→06 ·
  33→25 · 34→42 · 35→46 · 36→05 · 37→51.
- **New devices:** through one lobe (the mark bigger than the tile), three
  nights stacked, the diptych, the quiet tile, the greyscale archive series,
  the portrait series, the loud-figure series (274 · 150+ · 1,000+), the
  highlights series (eight events, one layout), the rooms series on Paper, the
  weekly as four cells, the credits carousel (every name, three frames).
- **Every post has alt text**, and the build warns when a caption's first
  sentence would be truncated by Instagram (125 characters).
- **Three editions** in `src/grid.mjs`, rendered as `grid-1..3.jpg`; `thumbs.jpg`
  shows every post at 120px — the legibility check: one thing per tile must
  read at that size.
- Renderer simplified: `posts.mjs` (posts, layout, helpers) + `extras.mjs`
  (stories, carousels, reels, covers); the `formats/` modules are gone. JPEG
  quality 90.
- The name wall reads the credits from `oddfest-2026.json` (lists and
  subgroups); a hand-typed slice is gone.

Still placeholders: photo credits read "Photo: ODDfest" until the
photographer's name is added; "Doors at 19." and "@handle" are template text.

## 1.1 — 2026-09-20 · ODD on Instagram

`brand/social/` grew from twenty formats to a signature. What changed and why:

- **The square is the photograph.** Instagram's profile grid shows only the
  centre square of a 4:5 post, so photographs now fill exactly 135–1215px and
  every word lives in the two Ink bands above and below. Scrims are gone from
  the social system: type never sits on a photograph.
- **Type as image** is a documented exception to the five sizes: one word or one
  figure may exceed Hero when it is the image (cropped by the tile), never a
  sentence. `post-21`, `reel-1`.
- **The mark as a window** (`post-22`, `story-5`) and **the mark, breathing**
  (`post-34`) reuse the site's own path and steam filter; neither is redrawn.
- **The strike-through** left the nav and became a way of saying what ODD is
  not (`post-23`, `post-24`, `story-4`). It is the only non-hairline rule.
- **The footer bar** (mark + URL on every tile) was retired. It made every post
  a template; the mark now appears where it means something.
- **Three-tile panorama** and **nine-frame sheet** formats, a planned edition
  of twelve (`src/grid.mjs`) rendered as the profile (`grid.jpg`, `phone.jpg`),
  two reel covers, and ideas 55–104 in the bank.
- Renderer: `formats/*.mjs` modules, `--only=` partial builds, `wide: 3`
  panoramas clipped into a/b/c.

Still placeholders: every photo credit reads "Photo: ODDfest" until the
photographer's name is added from the photobank. The panorama source is 1800px
wide (1.8× on a 3240px band); a larger export from the photographer is better.

## 1.0 — 2026-09-18 · the visual system, formalised

The website's design language became a brand system: a designed brand book at
`/brand-book/`, one canonical asset set, machine-readable tokens, an editable
deck system, and the guides that keep all of it honest. Full findings:
`brand/AUDIT.md`.

Nothing here is a redesign. Every change below either removes an accident,
fixes a measured accessibility failure, or gives an existing decision a name.

### Colour

| Change                                                                                                   | Why                                                                                                                                                                                                                                                                                  |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Added `--color-heat`, and replaced ~30 hardcoded `--color-amber-bright` hover rules with it.             | Ember-as-hover was already the rule everywhere; it just had no name. Under ODDspace's light theme it also measured **3.2:1** — the token now becomes Amber there (**4.9:1**).                                                                                                        |
| Added `--color-paper-35` / `--color-ink-35`.                                                             | The outline-control border was a literal in four components, each with a hand-written light-theme mirror. Four overrides deleted.                                                                                                                                                    |
| Added `--color-clay-read` (flips light/dark).                                                            | The footer's contrast-corrected clay was six hex literals.                                                                                                                                                                                                                           |
| Renamed `--color-ticket-blue` → `--color-signal-deep`.                                                   | Named for its role — Signal deep enough to carry Paper text (4.8:1) — not for the page that introduced it.                                                                                                                                                                           |
| Consent banner and legal "Cookie settings" buttons moved from `--color-signal` to `--color-signal-deep`. | Paper on Signal is **3.3:1**, under AA for the Small size every button uses. Now 4.8:1.                                                                                                                                                                                              |
| Light ramp retuned: `--color-ink-60` 60% → 70%, `--color-ink-40` 55% → 62%.                              | The mirrored opacity measured **4.1:1** on Paper and 3.9:1 on a raised card — under AA for every eyebrow on ODDspace, in the mobile menu and in the newsletter panel. Ink on Paper needs more opacity than Paper on Ink for the same ratio; both ramps are now tuned by measurement. |
| `rgb(36 34 32 / …)` → the Ink ramp; `#000`/`rgb(0 0 0 …)` → Ink; `#fff` → Paper.                         | A third near-black and two absolutes had crept in. Scrims and shadows are Ink, not print black — the palette's whole premise.                                                                                                                                                        |

### Shape

| Change                                                                                                                             | Why                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Added `--radius-pill` and replaced 22 `999px` literals.                                                                            | The pill comes from the mark; it deserves a token.                                                                                                               |
| Consent banner 16px, ticket sheet 16px, legal table 8px, skip link 6px, media copy button 3px → `--radius-panel`, square, or pill. | Five one-off radii beside the two documented ones. The system is now: square content, 10px floating panels, pill actions — nested corners derived with `calc()`. |
| ODDfest's partner box and ODDspace's venue ask box: radius removed.                                                                | Every other content block on the site is square.                                                                                                                 |
| Consent banner's shadow literal → `--shadow-panel`.                                                                                | One elevation for every floating surface.                                                                                                                        |

### Logos

| Change                                                                                                                          | Why                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every lockup is now generated by `brand/logos/build.py` from the mark path and Forta.                                           | The construction (cap height 0.484H, baseline 0.7398H, gap 0.2709H, tracking 0.09em) was reverse-measured from the ODDfest master in the approved kit, and reproduces it to within 0.05 units. A new product now costs one line. |
| ODDspace's lockup moved its suffix out by 0.12 × the mark height.                                                               | It sat closer to the mark than the master. Now identical construction.                                                                                                                                                           |
| ODDference is an SVG; the PNG is deleted. Its two hand-tuned size compensations (Aftermovie 47px, hero ratio comment) are gone. | A raster mark forced per-component fudges. Equal height now means equal mark.                                                                                                                                                    |
| Artwork fill `#EAE5E1` → Paper `#E2DFDE`; the ODDfest master's clipped T is fixed.                                              | An off-palette off-white, and a clip-path narrower than the artwork.                                                                                                                                                             |
| New: ODDstudio, ODDagency and ODDcity lockups, ink/paper SVG + PNG for everything, and the app icon.                            | Proof the construction scales, and one canonical file per thing.                                                                                                                                                                 |

### Documentation, tokens and tooling

- **`/brand-book/`** — a 20-chapter designed brand book, built out of the system
  it documents, with live specimens rather than screenshots. `noindex`, not in
  the nav or the sitemap.
- **`brand/tokens/brand-tokens.json`** — every colour, role, contrast pair, type
  role, space, radius, motion value, image ratio and logo number, for tools that
  are not the website.
- **`scripts/check-brand-tokens.mjs`** (`npm run check:brand`, in `npm run
quality` and CI) — fails the build when the JSON drifts from `src/styles/`.
- **`brand/BRAND-GUIDE.md`** — the instruction manual for a person or an agent:
  new page, new section, campaign, new sub-brand, deck, print, and what to do
  when the system seems to need something new.
- **`brand/AUDIT.md`**, this changelog, and `brand/README.md`.
- **`brand/fonts/`** — Forta and three static Gabarito cuts, with both OFL texts,
  so decks and print have real files to install.
- **`brand/deck/`** — the 16:9 template (21 archetypes) and an example deck,
  generated by PptxGenJS from these tokens, with previews. Isolated tooling: the
  website never imports it.

### Tested against an agent, then fixed

`BRAND-GUIDE.md` and `brand-tokens.json` were handed to an agent with **no
access to this repository** and asked to build a page for a product that does
not exist yet (ODDcity). It came out recognisably ODD — the lockup, a
premise-then-point statement, an eyebrow over a centred head with its hairline,
empty ruled cells where photographs would go, and copy that says out loud that
nothing is announced. What it had to guess became these:

- **`brand/tokens/odd.css`** — the website's CSS assembled into one file
  (tokens, the five roles, `.wrap`, `.flow`, `.section-head`, `.eyebrow`, the
  section rhythm, the base rules, the grain, the Pill, `.theme-light`).
  Generated by `brand/tokens/build-css.mjs` from `src/styles/`, and
  `npm run check:brand` fails when it is stale. Half the guide used to be
  pointers into files an outsider cannot read.
- `brand-tokens.json` now carries the composed `font` shorthand and the size /
  tracking variable names per role, and the **real opacity** of every ramp step
  (the step names are historical: "40" is 55% on Ink and 62% on Paper).
- **§3.5 Working outside this repository** — the page skeleton, the hero
  anatomy (which element is the `h1`, lockup size, meta line, scrim), the grid
  convention behind the breakpoints, the 44px touch target, and the one that
  was a genuine contradiction: "no boxes" versus "card borders" — hairlines are
  the grid, a border around one lone card is not.
- **§6.5 When the thing is not announced yet** — what the ask is when there is
  no channel (`hello@oddfest.co`, never a dead button, never "Coming soon"),
  and what goes where a photograph belongs but none exists.
- **§10.5 Voice, in ten real lines** — the guide had voice principles and not
  one example, so an unfamiliar writer drifted to generic fastest. Ten real
  site lines, plus the banned constructions.

### Superseded

The August 2026 "Signal & Ember" guideline set (`~/Projects/AI/apps/odd-brand-guidelines/`)
documented a ten-role type scale, 0.32em eyebrow tracking, a 6rem section rhythm
and a 4px footer rule. All four were superseded by the site itself between
2026-09-13 and 2026-09-17. This system replaces that set and is generated from
the live tokens so the same drift cannot happen twice.

### Deliberately not changed

- The strike-through nav, the Ember keyline, the single Ultraviolet wash, the
  steam filter, the grain, the custom cursor, the warping headlines, the
  drifting rails, ODDspace's full inversion, the centred section heads.
- The five-size ladder, both container widths, the spacing system: they were
  already right.
- Component-level breakpoints, which are content decisions.
- The open items in `brand/AUDIT.md` §5, which need their own passes.
