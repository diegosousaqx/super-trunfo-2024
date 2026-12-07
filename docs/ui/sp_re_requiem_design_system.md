---
name: "SP-RE Requiem"
description: "Cold, rain-soaked survival horror design system for Super Trumps RE, pairing distressed Oswald caps, Special Elite typewriter notes, Inter UI, and Barlow Condensed HUD numbers."
---

# SP-RE — Design Specification (Requiem-inspired redesign)

Status: **specification only** — nothing here is implemented yet. When this is
approved, implement it in the phases of §13 and check the acceptance criteria
of each phase.

## 1. Goal and principles

The current game looks like a dark template with a Resident Evil sticker on
it: flat near-black panels (`#10100f`), off-white text, a gold legendary
gradient and a background photo. It reads "dark", not "Resident Evil".

The redesign takes the **mood** of *Resident Evil Requiem* (Capcom, 2026) —
ruined Raccoon City, cold rain, desaturated concrete, distressed blood-red
type, grunge textures — and rebuilds the game's visuals and layout around it.

Principles:

1. **Atmosphere first, legibility always.** Grunge is texture, never noise
   over text. Nothing may drop body text below 4.5:1 contrast.
2. **Original art only.** We borrow a mood and a palette family, never
   Capcom's logos, key art, or commercial fonts (§2, §14).
3. **Breathing room.** Every element gets its own place in the grid. No more
   absolute-positioned pieces colliding on small screens (§7).
4. **Same game, new skin.** No rule changes. The redesign is visual and
   structural only: tokens, layout, assets, tutorial, mute button.
5. **Mobile is a first-class screen**, not a shrunk desktop (§7.3).

## 2. What we take from Resident Evil Requiem — and what we don't copy

Reference (public marketing material, Feb–Mar 2026):

- **Key art:** photorealistic CGI, heavy rain, a ruined gray cityscape under
  an overcast sky, a cold palette dominated by blues, grays and reds, with
  the title in large distressed blood-red lettering. Tagline tone: *"a
  requiem for the dead, a nightmare for the living."*
- **Logo treatment:** `RESIDENT EVIL` in large bold distressed capitals
  (white or blood-red on black), with `requiem` below in a smaller
  typewriter-style font, underlined with rough lines. In some versions the
  `9` replaces the `q`.
- **Typography in the game:** condensed scratchy caps for the logo; a
  typewriter face for menus; a clean humanist sans for UI body; a condensed
  sans for HUD numbers and button prompts.
- **Visual tags:** cool tones, dark, earth tones, muted, gritty, gothic,
  film noir, photorealistic.

What we **borrow**: the cold desaturated palette, the distressed
condensed-caps + typewriter pairing, the rain/ruin/grunge texture language,
the "one blood-red accent on near-black" discipline.

What we **do not copy**:

- No Capcom logos. The current card back uses the Umbrella logo
  (`umbrella-svg-logo.svg`) — it **must be replaced** by an original emblem
  (§6).
- No `RESIDENT EVIL` / `requiem` logotype, no key art, no screenshots.
- No commercial fonts (Plak, Frutiger, ITC American Typewriter, Univers,
  Helvetica). §4 names open-license substitutes with the same *roles*.
- No copied textures. Grunge is generated (SVG noise, CSS gradients) or
  drawn originally (§5).

## 3. Color palette

New tokens in `vars.css`. Values are original picks inspired by the key art's
families (cold blue-gray, concrete, blood red), not samples from Capcom art.

| Token | Value | Role |
|---|---|---|
| `--rq-abyss` | `#0a0c0e` | Page background, deepest black with a cold tint |
| `--rq-coal` | `#12161a` | Panels, dialogs, card backs |
| `--rq-ash` | `#1c2228` | Raised surfaces, attribute panel background |
| `--rq-concrete` | `#3a444d` | Borders, dividers, disabled states |
| `--rq-fog` | `#8b98a3` | Secondary text, icons, muted labels |
| `--rq-bone` | `#e8e4d8` | Primary text, headings, selected attribute |
| `--rq-rain` | `#5b7a8c` | Cold blue accent (links, focus rings, hover) |
| `--rq-blood` | `#9e1b23` | Blood-red accent — sparingly, large text and markers only |
| `--rq-blood-bright` | `#c22733` | Blood red at hover / glow strength |
| `--rq-rust` | `#7a4a2b` | Rust gradients on metal surfaces (buttons, deck stack) |
| `--rq-moss` | `#6f8f6a` | Win state (desaturated sage — red is reserved for danger) |

Rules:

- **Red is danger, not decoration.** Blood red is used for: lose/defeat
  states, the "music playing" dot (§10), the pot marker, and the title
  accent. Never for body text, never for the Play button.
- **Win is moss, lose is blood, tie is concrete.** The current
  `rgb(40, 80, 0)` win green is too saturated; `--rq-moss` keeps the muted,
  earthy Requiem feel.
- **Legendary cards keep their gold.** The current gold treatment
  (`#d1b464` border + `--legendary-gradient` + shine sweep) stays
  exactly as it is — gold is the established "legendary" signal and it
  reads well against the cold palette. It is the one deliberate exception
  to the cold palette. Red stays reserved for danger.
- **Contrast minimums:** bone on abyss ≈ 13:1; fog on coal ≈ 6:1; blood
  on abyss is only for large text (≥ 24px) and non-text markers.
- Keep the old `--st-25-*` tokens until the migration is done, then delete
  them (phase 0/1 must not leave dead variables — the same rule as PR #3).

```yaml
colors:
  abyss: "#0a0c0e"
  coal: "#12161a"
  ash: "#1c2228"
  concrete: "#3a444d"
  fog: "#8b98a3"
  bone: "#e8e4d8"
  rain: "#5b7a8c"
  blood: "#9e1b23"
  blood-bright: "#c22733"
  rust: "#7a4a2b"
  moss: "#6f8f6a"
  gold: "#d1b464"
  dark:
    surface: "#0a0c0e"
    on-surface: "#e8e4d8"
    surface-container-low: "#12161a"
    surface-container: "#1c2228"
    on-surface-variant: "#8b98a3"
    primary: "#e8e4d8"
    on-primary: "#0a0c0e"
    secondary: "#5b7a8c"
    on-secondary: "#030405"
    outline: "#3a444d"
    error: "#9e1b23"
    on-error: "#e8e4d8"
    success: "#6f8f6a"
    on-success: "#0a0c0e"
```

## 4. Typography

Open-license fonts (Google Fonts, OFL). No commercial Requiem fonts.

| Role | Font | Usage |
|---|---|---|
| Display / titles | **Oswald** 600–700, all caps, tight letter-spacing | `SP-RE` wordmark, dialog titles, card names, "first to 10" |
| Subtitle / typewriter | **Special Elite** 400 | Taglines, the tutorial's "file notes", flavor text under the logo |
| UI body | **Inter** 400–600 | Rules, buttons, labels, footer — with system fallback |
| HUD numbers | **Barlow Condensed** 600, tabular figures | Points, deck counts, pot count, "3 / 10" |

Notes:

- The distressed look comes from **texture, not from the font file**:
  the display face gets a subtle SVG-noise mask at low opacity
  (§5). Never use a "grunge font" for body text — it kills legibility.
- Load with `preconnect` + `display=swap`; keep the current Noto Sans JP
  only as a fallback for CJK glyphs, not as the primary face.
- Type scale: display `clamp(1.8rem, 5vw, 3rem)`; section titles
  `1.25rem`; body `1rem` / `1.5` line-height; small labels `0.8rem`.
- Card names stay uppercase; attribute names stay lowercase (as today).

```yaml
typography:
  display-lg:
    fontFamily: "Oswald"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Oswald"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Oswald"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0.25px
  headline-md:
    fontFamily: "Oswald"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0.25px
  title-md:
    fontFamily: "Special Elite"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 26px
  body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  hud-lg:
    fontFamily: "Barlow Condensed"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 44px
  hud-lg-mobile:
    fontFamily: "Barlow Condensed"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 32px
  hud-sm:
    fontFamily: "Barlow Condensed"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 20px
```

## 5. Grunge texture system

All textures are generated or drawn for this project. Budget: the whole
texture layer must cost < 100 KB and zero layout shifts.

1. **Film grain (global).** One SVG `feTurbulence` noise tile as a data-URI
   background, `opacity: 0.05`, `pointer-events: none`, fixed overlay on
   `body::after`. Never above text contrast — it sits *behind* content
   panels, not over them.
2. **Scratches.** Thin `::before`/`::after` lines (1px, bone at 0.08
   opacity), irregular lengths, on the menu, dialogs and card frames only.
   Never across the attribute list.
3. **Torn / distressed edges.** `mask-image` with a noise gradient on the
   dialog frames and the title banner. Buttons get a 1px concrete border
   with a 2px offset "torn" shadow instead of a perfect rounded corner —
   the radius stays small (`2–4px`), never pill-shaped.
4. **Blood splatter (original SVG).** Irregular blobs + droplets drawn for
   this project. Used only as an accent: behind the final win/lose dialog
   title and on the menu wordmark. Never on buttons, never on the cards,
   never animated.
5. **Rust.** `linear-gradient` with `--rq-rust` at ≤ 0.25 opacity on metal
   surfaces (action buttons, deck stack edges). No rust on text.
6. **Rain (optional, cheap).** A `repeating-linear-gradient` streak layer
   over the board background, falling via `transform: translateY` only,
   `opacity: 0.06`, `12s linear infinite`. Disabled under
   `prefers-reduced-motion`. This is the *only* moving texture.
7. **Legibility guard.** Any text sits on a panel with a solid or
   `rgba(10,12,14,0.85)` background. Texture opacity caps: grain 0.05,
   scratches 0.08, splatter 0.5 (behind titles only).

## 6. Assets to create

All in `assets/image/`, original work. Replace — don't patch — the listed
current files.

| Asset | Spec | Replaces / notes |
|---|---|---|
| `bg-ruins.webp` | 1920×1080, original ruined-city skyline silhouette in fog and rain, cold blue-gray, dark enough for bone text on top | `st-25-bg-image.webp` (board + menu background) |
| `bg-menu.webp` | Darker crop/variant of the same skyline, 1600×900 | menu background (currently shares the board image) |
| `card-back.svg` | Original emblem: a distressed raven-skull mark inside a torn circle, bone on coal. **No Umbrella logo.** | `umbrella-svg-logo.svg` |
| `btn-texture.png` | Tileable 256×256 brushed-metal + rust speckle, subtle | button backgrounds (replaces `st-re2025-btn-bg.png`) |
| `noise.svg` | `feTurbulence` grain tile, 128×128 | §5.1 (can also be a data-URI) |
| `splatter.svg` | Original blood-splatter accent, bone-safe | §5.4 |
| `pot-chip.svg` | Small stacked-cards/chip icon for the pot indicator | inline SVG alternative is fine |
| Tutorial icons (5) | Inline SVG, 48×48, stroke-only, bone: target, shuffle, hand-pick, pot, trophy | §9 slides |

Rules for card art: the 24 character portraits stay as they are. Grunge
applies to *frames, backgrounds and chrome* — never a filter over the
character art (it would muddy the faces).

## 7. Layout — new disposition of components

### 7.1 What's wrong today

- Points are `absolute` in the top corners, the turn indicator is
  `absolute` top-center: on ≤ 431px the three collide and the indicator
  shrinks to `0.85rem`.
- Cards are a fixed `240px` (or `45vw`) in a single-column grid with
  `place-content: center`; on short screens (≤ 620px tall) they shrink to
  `10rem` and the attribute list gets cramped.
- Actions are `absolute` bottom, full-width, edge-to-edge, over a
  background image — no breathing room, no thumb zone.
- The music button is `120×48px` top-right on desktop (too big) and jumps
  to *centered* on mobile (inconsistent placement).
- The help button is `absolute` bottom-left, next to the actions — easy to
  tap by accident.
- The board is `height: calc(100vh - 56px)` with `overflow: hidden` and a
  footer below it: on short screens the board is squeezed instead of
  scrolling.

### 7.2 App shell (all screens)

```
┌─────────────────────────────────────────────┐
│ header: [SP-RE wordmark]   [help ?] [mute]  │  ← real flex bar, 56px
├─────────────────────────────────────────────┤
│ main: board (grid areas, §7.3–7.5)          │
├─────────────────────────────────────────────┤
│ footer: logo, dev, links, disclaimer        │  ← flows after main
└─────────────────────────────────────────────┘
```

- The header is a real element, not absolutely positioned buttons.
  The mute and help buttons live in it on **every** screen (§9, §10).
- The board is a CSS grid with named areas. The page scrolls vertically
  if the viewport is short — the board never squeezes cards below
  legibility.
- Spacing scale: `4 / 8 / 16 / 24 / 32px`. Minimum touch target: `44px`
  (primary actions `48–52px`). Safe-area insets via `env(safe-area-inset-*)`.
- Breakpoints: `431px`, `620px`, `768px`, `1024px` (keep the existing
  431/620, add 768).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 16px
```

```yaml
rounded:
  sm: 2px
  DEFAULT: 4px
  md: 4px
  lg: 6px
  full: 9999px
```

### 7.3 Desktop (≥ 1024px)

```
grid-template-areas:
  "score   score   score"
  "cpu     cards   player"
  "turn    turn    turn"
  "actions actions actions";
grid-template-columns: 220px 1fr 220px;
```

- **Score strip (top):** both scores side by side, centered, with the
  target visible: `YOU 3 — 2 CPU · first to 10`. Deck stacks sit under
  each score (vertical mini-stack, not a number alone).
- **Center:** the two cards side by side, `width: clamp(180px, 22vw, 260px)`,
  aspect `1.1 / 1.6`, with a `VS` divider between them that carries the
  pot chip when the pot is non-empty.
- **Side rails:** computer rail (left) and player rail (right) hold the
  score, deck stack and a small status line ("picks next" marker on the
  side that picks the attribute).
- **Turn indicator:** its own row under the cards, full-width, centered —
  never overlapping the scores.
- **Action dock:** centered, `max-width: 640px`, `gap: 16px`, buttons
  `48px` tall: `[ Shuffle ] [ Play ] [ Restart ↺ ]`. Play is the primary
  (bone background, abyss text); Shuffle/Restart are ghost buttons
  (concrete border, transparent background).

### 7.4 Tablet (768–1023px)

Two-column simplification of the desktop grid: the side rails collapse
into the score strip (scores + deck counts in one row), cards stay side by
side at `clamp(160px, 30vw, 220px)`, action dock full-width with `16px`
side margins.

### 7.5 Mobile (≤ 767px, incl. ≤ 431px)

Single column, top to bottom — the order a thumb expects:

```
1. header (56px): wordmark left, help + mute right
2. score strip: YOU 3 — 2 CPU · first to 10 · pot chip (if any)
3. cards row: two cards, width clamp(120px, 42vw, 200px), aspect kept
4. turn indicator (one line, no wrap: "Your turn — pick an attribute")
5. attribute hint / selected-attribute feedback
6. action dock: [ Shuffle ] [ Play ★ full-width, 52px ] [ Restart icon ]
```

- The dock is `position: sticky; bottom: 0` inside the board with a
  `16px` margin and a faded coal background, so Play is always reachable
  without covering the cards.
- No absolute positioning inside the board at all. The old
  `.computer__points` / `.user__points` corner absolutes are deleted.
- Short screens (`max-height: 620px`): cards floor at `120px` wide and the
  page scrolls — never shrink below that.

## 8. Components

- **Menu:** full-board background (`bg-menu.webp` + grain + rain),
  wordmark in Oswald caps with the splatter accent, typewriter tagline
  (*"A requiem for the dead. A nightmare for the living."* — original line,
  not Capcom's), Start (primary) + Help (ghost). Warning block stays, in
  fog text.
- **Score strip:** Barlow Condensed numbers, `2.5rem` desktop / `1.8rem`
  mobile; the leader's number gets the moss/blood tint; the target
  ("first to 10") is always visible, in fog, `0.8rem`.
- **Turn indicator + pot:** one line, Oswald 600; the pot appears as a
  chip (`Pot: 2 cards`) with the pot-chip icon, blood-tinted border.
  `aria-live="polite"` so screen readers announce the turn change.
- **Cards:** keep the flip/hover/elevate animations and timings
  (`600ms` / `500ms` / `630ms`); frames get the concrete border +
  torn-shadow treatment; legendary cards keep their current gold border,
  gold gradient and shine sweep unchanged (§3); the attribute panel keeps its dark `rgba` backing so text
  stays legible over the art; the selection hint stays the full-outline
  opacity pulse (PR #3 fix — do not regress it).
- **Attribute panel:** radio rows keep the current behavior; the selected
  row fills bone with abyss text; on the computer's turn the rows are
  disabled and the computer's pick is shown the same way (existing
  behavior, new skin).
- **Action dock:** §7.3/§7.5. Disabled Play is dimmed concrete, never red
  (red means "you lost", not "you can't click yet").
- **Dialogs:** win/lose/tie/final keep their current triggers; frames get
  the torn-edge mask + grain; win title in moss, lose in blood, tie in
  fog; the final dialog keeps the Restart button; the splatter accent sits
  behind the final title only.
- **Footer:** unchanged content, fog text, tighter spacing on mobile.

## 9. Help tutorial — horizontal-scroll carousel

The `?` help dialog stops being a markdown list. It becomes a short
tutorial: a **horizontal scroll-snap carousel** with a swipe hint arrow.

**Structure** (replaces `#guide-visualizer`'s markdown rendering; the
content is the same text as `guide.js`, ported to slides):

| Slide | Title | Body (2–3 short lines) | Icon |
|---|---|---|---|
| 1 | The goal | Be the first to 10 points. Points win the match — not the cards. | target |
| 2 | Your cards | You and the computer get 12 cards each. Stats are drawn fresh every match, so no card is unbeatable. | shuffle |
| 3 | Play a round | Shuffle for a random card. Whoever lost the last round picks the attribute — you pick first. Highest value wins and takes the loser's card. | hand-pick |
| 4 | Ties & the pot | On a tie nobody scores — both cards go to the pot. The next winner takes them all. | pot |
| 5 | Winning | Win a round, score 1 point. First to 10 takes the match. | trophy |

**Behavior:**

- Container: `display: flex; overflow-x: auto; scroll-snap-type: x mandatory;`
  one slide per view (`min-width: 100%; scroll-snap-align: start`), hidden
  scrollbar, `-webkit-overflow-scrolling: touch`.
- **Swipe hint:** an animated chevron (`›`) pinned to the right edge,
  bouncing horizontally (`1.2s ease-in-out infinite`), bone at 0.9
  opacity. It shows until the user scrolls past slide 1, then fades out
  and never returns during that session. On desktop the same chevron is
  clickable (advances one slide).
- **Progress:** 5 dots under the carousel (current = bone filled, others =
  concrete outline) + a counter `1 / 5` in Barlow Condensed. Dots are
  buttons — tapping one scrolls to that slide.
- **Input:** swipe (touch), drag (mouse), arrow buttons `‹ ›` on desktop,
  keyboard `←`/`→`, `Esc` closes. Focus is trapped in the dialog while open.
- **CTA:** slides 1–4 show a ghost `Skip` button (closes); slide 5 shows
  the primary `Let's play` button (closes). The dialog keeps the same
  `showGuide` scale-in animation.
- **Implementation:** slides rendered from a data array in `guide.js`
  (same source as the current `MARK_GUIDE` text); a scroll listener updates
  dots/counter and hides the chevron; `scrollIntoView({ behavior: "smooth" })`
  for dot/arrow navigation. `prefers-reduced-motion` disables the chevron
  bounce and the smooth scroll.

## 10. Music mute button

The current button is `120×48px` with an `ON` text label on desktop and
jumps to centered on mobile. New spec:

- **Size:** `44×44px`, icon-only, in the header bar top-right on every
  screen — same place, same size, always.
- **Look:** bone music-note icon on coal, `1px` concrete border, `4px`
  radius. Hover/focus: rain-blue border. When music is **on**, a `6px`
  blood-red dot sits at the icon's top-right corner (the "playing"
  signal). When muted, the icon shows a slash and dims to fog.
- **Detectability (compact but findable):** fixed header position (never
  covered by cards or dialogs), high-contrast icon, the red playing dot,
  and a `title`/`aria-label` tooltip ("Music on/off"). No text label —
  the icon + dot carry the state.
- **Behavior:** unchanged — toggles the main theme; the state persists
  for the session. Keyboard-focusable, `aria-pressed` reflects the state.

## 11. Motion and feedback

- Keep: flip `600ms`, shuffle `500ms`, elevate `630ms`, dialog scale-in
  `200ms`, selection-hint pulse `2.5s`.
- Add: chevron bounce `1.2s`, rain fall `12s`, pot-chip pop `200ms` when
  the pot grows, score-count tick (number briefly scales `1.15`).
- All motion is `transform`/`opacity` only. No layout animations.
- `prefers-reduced-motion: reduce` disables rain, chevron bounce, shine
  sweep and smooth scrolling.

```yaml
motion:
  card-flip:
    duration: 600ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  card-shuffle:
    duration: 500ms
    delay: 0ms
    timingFunction: ease-out
  card-elevate:
    duration: 630ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  dialog-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  selection-pulse:
    duration: 2500ms
    delay: 0ms
    timingFunction: ease-in-out
  chevron-bounce:
    duration: 1200ms
    delay: 0ms
    timingFunction: ease-in-out
```

## 12. Accessibility

- Contrast: body text bone on abyss/coal ≥ 7:1; secondary fog on coal
  ≥ 4.5:1; blood only for large text and non-text markers.
- Focus: `:focus-visible` gets a `2px` rain-blue outline everywhere
  (radios, buttons, dots, dialog controls).
- Touch targets: ≥ `44px` everywhere; primary actions `48–52px`.
- The turn indicator is `aria-live="polite"`; the pot chip announces
  changes; the carousel has `role="region" aria-roledescription="carousel"`
  with labelled slides.
- The game stays fully playable by keyboard: `Tab` to a radio, `Space` to
  select, `Enter` on Play, `←`/`→` in the tutorial.

## 13. Implementation plan

Work in this order. Each phase lands separately and must pass its
acceptance criteria before the next starts. No phase changes game rules.

| Phase | Work | Acceptance |
|---|---|---|
| 0 | Tokens + fonts: new `--rq-*` tokens in `vars.css`; Google Fonts links (Oswald, Special Elite, Inter, Barlow Condensed); remove `--st-25-*` after migration | No dead variables; fonts load with `display=swap`; no layout shift from font swap |
| 1 | App shell + header: real header bar; mute + help move into it; footer flows after main | Mute/help in the same place on 375px and 1440px; no absolute buttons left in the board |
| 2 | Layout restructure: grid areas (§7.2–7.5), score strip, side rails, action dock, card sizing with `clamp()` | No overlap at 375, 431, 768, 1024, 1440px widths and 620px height; cards never below 120px; page scrolls instead of squeezing |
| 3 | Grunge assets: `bg-ruins.webp`, `bg-menu.webp`, `card-back.svg`, `btn-texture.png`, `noise.svg`, `splatter.svg`, tutorial icons | All assets original (no Capcom art); total texture budget < 100 KB; Umbrella logo gone |
| 4 | Cards restyle: frames, legendary kept gold (§3), attribute panel, selection hint | Flip/hover/elevate timings unchanged; legendary gold untouched; selection hint still full-outline pulse; text legible over art |
| 5 | Tutorial carousel: markup + CSS + `guide.js` rewrite (§9) | 5 slides, snap works on touch + mouse + keyboard; chevron hides after first swipe; dots/counter sync |
| 6 | Mute button + dialogs polish (§10, §8) | `44×44px`, red dot when playing, `aria-pressed` correct; dialogs keep triggers and timings |
| 7 | QA | 35-check game harness + 18-check rules tests pass; manual check on 375×667, 431px, 768px, 1024px, 1440px; short-screen check; reduced-motion check; keyboard-only playthrough |

## 14. Out of scope / do-not-copy

- No rule changes, no balance changes, no new cards.
- No Capcom logos, key art, screenshots, or commercial fonts.
- No copied textures or "distressed" filters over the character portraits.
- No new dependencies beyond Google Fonts (no framework, no build step —
  the game stays vanilla HTML/CSS/JS).
- No redesign of the footer content or the warning/disclaimer text.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
