# Design System

## 1. Purpose

**Wrapped** is the look of Secret Santa. It's built from the things a real Secret Santa is made of: names on folded slips, kraft-paper gift tags on twine, red ribbon, and the question everyone asks the next day, *"Who did you get?"* The base is the pine-green stage, white type, Santa-red pill and mint canvas of the "Xmas Wish" reference, plus a felt texture taken from its plush tree.

It should feel happy, a little cheeky and unmistakably about gifts. It should also be calm enough for a grandparent opening an invite link on a phone. This file is the single source of truth for every page and component. The tokens live in `src/app/globals.css`, and this file names each one. If something you need isn't here, add it here first, then build it.

**What shaped it (research, 2026):**

- Award juries rewarded neat typography and motion paired with bold, expressive shapes, and motion treated as part of the system (Readymag Websites of the Year 2025; Awwwards Site of the Year 2025).
- 2026 leans tactile and handmade ("Anti-AI Crafting": felt, cut paper, grain), with expressive, kinetic type.
- Every "AI slop" checklist names the same tells: default fonts, icons in circles above every heading, identical card grids, uppercase eyebrows, gradient stat cards and copy nobody would say out loud.

Wrapped answers with subject-specific objects, an opinionated type pairing and a human voice.

## 2. Design Principles

1. **Everything is a gift.** Use the materials of gift-giving (tags, twine, ribbon, kraft paper, perforation) instead of generic cards and icon bubbles. If an element could appear on any SaaS site, it doesn't belong here.
2. **One stage, one story.** Every page opens on the pine stage with its title in white. The content follows on white panels that overlap the stage's edge.
3. **Red means "do this".** Santa red is for the single most important action on a screen, links, and the ribbon on a gift waiting to be opened (which is itself an action).
4. **Talk like a person at the party.** Specific, warm, a bit playful: "Who did you get?", "Links to the exact jumper are very welcome." Never "Streamline your gifting experience."
5. **Delight answers people.** Motion celebrates what someone just did, like drawing names or unwrapping. The only ambient motion is the hero's tag and a little snow.
6. **The surprise is sacred.** No layout, colour or animation ever hints at who drew whom. A wrapped match also hides it from anyone reading over your shoulder.

## 3. Foundations

### Colors

All colours are CSS variables in `src/app/globals.css`, mapped to Tailwind through `@theme inline`. Use the utility (`bg-primary`, `text-kraft-ink`), never the raw value.

**Light is the default theme.** A Light / Dark selector in the header (`ThemeToggle`) switches between them. The choice is saved in the browser (`localStorage`, key `theme`) and applied by `ThemeScript` in the root layout before the first paint, so a dark choice never flashes light. Light tokens live on `:root` and dark tokens on `.dark` (a class on `<html>`). Tailwind's `dark:` variant follows that class, not the device setting.

**Core roles (shadcn slots)**

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--background` | Frost `#d8e4dc` | Night `#07120b` | The page canvas |
| `--foreground` | Ink `#101a13` | `#e9f1eb` | Text on panels |
| `--card` / `--card-foreground` | Snow `#ffffff` / Ink | `#0f1d14` / `#e9f1eb` | Panels |
| `--card-edge` | none | `#ffffff14` | Card hairline, dark mode only |
| `--popover` | `#ffffff` | `#132419` | Menus, dialogs, toasts |
| `--primary` / `--primary-foreground` | Santa red `#d13434` / `#ffffff` | same | The one primary button |
| `--primary-hover` | `#b82a2b` | `#e04646` | Primary hover |
| `--secondary` / `--secondary-foreground` | Mint `#e4eee7` / Pine `#0d3f15` | `#183022` / `#cfe5d5` | Secondary buttons, "settled" badges |
| `--muted` / `--muted-foreground` | `#eef3ef` / Moss `#56655a` | `#15261b` / `#9fb3a4` | Quiet fills, help text |
| `--accent` / `--accent-foreground` | Mint / Pine | `#1b3324` / `#e9f1eb` | Hover rows, menu highlight |
| `--border` / `--input` | `#d5e0d8` / `#c4d2c8` | `#ffffff1a` / `#ffffff29` | Dividers / field and outline edges |
| `--ring` | Emerald `#2f7d55` | `#5cbf8a` | Focus rings |
| `--link` | `#c02b2d` | `#ff8a84` | Inline links |
| `--destructive` | Crimson `#b42318` | `#f2706a` | Delete, remove, leave, cancel the draw |

**Gift-wrap materials (Wrapped additions)**

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--stage` / `--stage-glow` | Pine `#0d3f15` / `#1b612c` | `#0a3311` / `#165526` | The stage, its soft light |
| `--texture-felt` | white grain, SVG noise | same | Felt surface on the stage and kraft |
| `--on-dark` / `--on-dark-muted` | `#ffffff` / `#ffffffd9` | same | Text on the stage |
| `--glass` / `--glass-edge` | white 10% / 30% | same | Fills and edges on the stage |
| `--kraft` / `--kraft-ink` | `#ecd9b6` / `#2b1d0e` | `#e2cca4` / same | Gift tags and the wrapped gift |
| `--kraft-muted` / `--kraft-edge` | `#5b4630` / ink 20% | same | Secondary text and lines on kraft |
| `--twine` | `#a87447` | `#b9875a` | The string tags hang from |
| `--ribbon` / `--ribbon-shade` | `#d13434` / `#a32323` | same | Ribbon and bow on the wrapped gift |
| `--gold` | Envelope gold `#f19b34` | `#f5a84a` | Tag eyelets, confetti, preview-image accents. Never text. |

**Surface scopes.** These utilities repaint every shadcn slot inside them, so a `Button`, `Badge` or `Skeleton` placed there just works:

- `surface-stage`: pine with felt. Foreground becomes white, `muted` becomes glass, `secondary` becomes a white pill with pine text, and `ring` and `link` become white.
- `surface-kraft`: kraft paper with felt. Foreground becomes kraft ink, `muted-foreground` becomes kraft muted, and `link` becomes ink. Used through `<Card variant="gift">`.

**Contrast (WCAG 2.2 AA)**

| Pair | Ratio |
| --- | --- |
| Ink on Snow / on Frost | 17.8 / 13.6 : 1 |
| White / 85% white on Pine | 12.1 / 9.2 : 1 |
| Kraft ink / kraft muted on Kraft | 11.8 / 6.4 : 1 |
| Pine on Mint | 10.2 : 1 |
| Moss on Snow / on Frost | 6.2 / 4.7 : 1 |
| Link red on Snow | 5.8 : 1 |
| White on Santa red | 4.9 : 1 |
| Crimson on Snow | 6.6 : 1 |
| Dark: text / muted / link on card | 15.3 / 7.8 / 7.7 : 1 |

### Typography

Two families, clearly distinct, both loaded in `src/app/layout.tsx` with `next/font/google`:

- **Display: Bricolage Grotesque** (`--font-display`, also `--font-heading`). A variable grotesque with optical-size and width axes. Headlines are squashed (`font-stretch` 75 to 90%) and heavy, so they feel hand-set and a little mischievous. It also carries card titles and dialog titles.
- **Body: Atkinson Hyperlegible Next** (`--font-sans`), designed for legibility. It's chosen so everyone at the family table can read the invite. 16px / 1.5, weight 400.

| Utility | Size | Weight / width | Line height | Used for |
| --- | --- | --- | --- | --- |
| `type-display` | `clamp(3.5rem, 11vw, 9.5rem)` | 800 / 75% | 0.88 | The landing headline only |
| `type-headline` | `clamp(2.25rem, 3.5vw + 1.25rem, 4rem)` | 700 / 85% | 0.98 | Landing section headings |
| `type-title` | `clamp(2.125rem, 2vw + 1.5rem, 3.25rem)` | 700 / 85% | 1 | Page titles (`h1` in the hero), the match name |
| `type-heading` | 1.5rem | 700 / 90% | 1.15 | Headings on panels and tags |
| `type-name` | `clamp(2rem, 1.5vw + 1.5rem, 2.75rem)` | 800 / 75% | 0.95 | A name on a gift tag |
| `type-kicker` | 1rem | 700 | 1.3 | The short line above a title ("Organised by you") |
| `type-lead` | 1.1875rem | 400 | 1.55 | The sentence under a title |

- Everything is sentence case. No uppercase labels, no tracked-out eyebrows.
- Never colour or italicise one word in a headline for emphasis. The whole line carries the voice.
- Lines stay under about 75 characters (`max-w-xl` for leads).

### Spacing

Tailwind's 4px scale. Stick to **4 · 8 · 12 · 16 · 24 · 32 · 48 · 64** (`1 2 3 4 6 8 12 16`).

- Inside a card: 24px padding (`--card-spacing`), 16px between fields, 8px between buttons.
- Between cards: 24px. Between landing sections: 64 to 80px.
- Page gutter 16px. The stage is inset 8px from the viewport (12px from `sm`).
- The hero leaves 80 to 96px under its content so panels can overlap it by 56px.

### Radius

Pinned in `@theme inline`. Hierarchy shows in the radius, so not everything gets the same corner:

| Class | Value | Used for |
| --- | --- | --- |
| `rounded-full` | pill | Every button, single-line input, select trigger, badge, avatar |
| `rounded-md` | 12px | Menu items, the bottom corners of a gift tag |
| `rounded-lg` | 16px | Popovers, alerts |
| `rounded-xl` | 24px | Cards, dialogs, toasts, textareas |
| `rounded-2xl` | 32px | The stage and stage bands |
| `tag-shape` | clipped corners + punched hole | Gift tags |

### Shadows

Mostly flat. Panels separate by colour. Shadows belong to physical objects:

| Token | Used for |
| --- | --- |
| `shadow-xs` (none) | Inputs, outline buttons |
| `shadow-md` | Menus, selects |
| `shadow-lg` | Dialogs, toasts |
| `shadow-cta` | The primary button's red glow |
| `drop-shadow-tag` | Hanging gift tags (follows the tag's cut shape) |

### Breakpoints

Tailwind defaults, designed at 375px first.

| Name | Min width | What changes |
| --- | --- | --- |
| (base) | 0 | One column. The hero tag hangs under the buttons. Your groups lives in the account menu. |
| `sm` | 640px | Stage inset 12px. The how-it-works tags hang side by side on the garland. Your groups shows in the header. |
| `md` | 768px | App panels reach `max-w-3xl` |
| `lg` | 1024px | The hero tag hangs from the header beside the headline. Promises sit beside their heading. The closing band gets its tag. |

## 4. Layout

### Page Structure

```
Frost canvas
├── <SiteHeader>     pine stage, inset, rounded 32px
├── <main>
│   ├── <PageHero>   joins the header into one stage: kicker, h1, lead, actions
│   └── <PageBody>   white cards, pulled 56px up over the hero
└── <SiteFooter>     quiet text on the canvas
```

- `Stage` (`src/components/page-hero.tsx`) is the pine surface. Right after a header, the two join: the header squares its bottom corners and the stage overlaps it by 1px. On its own (the error page), it's a free-standing rounded panel.
- The page's `h1` lives in `PageHero`. Page-wide actions (Edit, Start a group) go in its `actions` slot.
- Loading states draw the same structure (`PageSkeleton`, `CardsSkeleton`).
- **Landing page:** a left-aligned `type-display` headline with the swinging `HeroTag` hanging from the header, then a white panel overlapping the stage with the three steps as tags on a twine garland, then the promises split by perforated lines, then a closing stage band with a tag addressed "To: The whole family".

### Grid Rules

- App pages: one column, `max-w-3xl`. Narrow pages (sign-in, invite, not found) use `max-w-md`.
- Landing: `max-w-6xl`. The hero is `[1fr_auto]` from `lg`. The garland is three columns from `sm`. Promises are two columns from `lg`.
- Content is left-aligned. Centring is for empty states only.

### Responsive Rules

- Start at one column. Add columns at `sm` or `lg` only.
- Touch targets are 44px (`h-11`). `size="sm"` (36px) is only for row actions.
- No horizontal scroll at 375px. Long names `break-words`; rows `truncate`.
- Display sizes scale with `clamp()`; don't add breakpoint font sizes on top.

## 5. Components

shadcn/ui on Base UI lives in `src/components/ui`. Restyle there by editing `cva` variants, never by overriding colours in `className`. Brand components live in `src/components`.

### Buttons

Every button is a pill. Each one squishes slightly when pressed (`scale-97`).

| Variant | Look | When |
| --- | --- | --- |
| `default` | Santa red, bold white text, red glow. Its icon wiggles on hover. | The one primary action on a screen |
| `secondary` | Mint fill with pine text (a white pill on the stage) | Positive secondary actions: add a wish, copy, the closing CTA |
| `outline` | `--input` edge on transparent (a white edge on the stage) | Neutral alternatives: Edit, See how it works, Sign in |
| `ghost` | Text only | Cancel, nav links, row actions |
| `destructive` | Crimson on a 10% crimson tint | Delete, remove, leave. Always behind a confirmation. |
| `link` | `--link`, underlined on hover | Inline actions |

Variants that don't want an edge set `border-transparent` themselves. The base class doesn't, so `outline` always shows its edge.

### Inputs

44px pills with 16px padding (`Input`, `InputGroup`, `SelectTrigger`). `Textarea` is `rounded-xl` and grows with its content. Labels sit above fields and help text below. Placeholders are real examples ("A good paperback mystery", "About R300").

### Cards

- **Default card:** Snow, 24px radius, no shadow and no visible edge in light mode. One concern per card.
- **Gift card (`<Card variant="gift">`):** kraft wrapping paper. It's used once, for your match, inside `WrappedGift`.
- **Gift tag (`GiftTag`):** kraft, clipped corners, a real punched hole with a gold eyelet, twine from above, and `drop-shadow-tag`. Tilt each tag slightly (`-rotate-2`, `rotate-1`); tied tags never hang straight. Tags sway on hover. Used for the hero, the how-it-works garland and the closing band.
- **Destructive zone:** a default card with `ring-1 ring-destructive/40`, placed last with extra space above.
- No icon-in-a-circle above card titles. If an icon helps scanning, it sits inline with the title at `size-5`.

### Navigation

- **Header:** on the stage. On the left, the logo: a red circle with a white gift, then "Secret Santa". On the right: the theme selector (a sun or moon icon button), then `Sign in` (outline) or `Your groups` (ghost, from `sm` up) and the avatar menu.
- **Theme selector (`ThemeToggle`):** a dropdown with a Light / Dark radio group under "Appearance". Light is the default.
- **User menu:** Your groups, Settings, System (admins only), Sign out.
- **Settings sections:** pills in the hero. The current one is `secondary` with `aria-current="page"`.
- **Footer:** Moss text on the canvas ("Made for gift swaps big and small. Nobody sees your match but you."), with links to Privacy and Terms.

### Modals

`AlertDialog` for every confirmation: 24px radius, 24px padding, `shadow-lg`. The title asks the question ("Draw names for 3 people?"), the description says exactly what happens, and the cancel button keeps things as they are ("Keep it as it is"). Errors show inside the dialog.

### Tables

There are none. Lists (members, sessions, activity) are `divide-y` lists inside a card, with the action on the right. Should a real table ever be needed, use shadcn `Table` in a card with sentence-case Moss headers and no zebra stripes.

### Feedback Components

| Component | Use |
| --- | --- |
| `toast` | Confirms what just happened, with the same verb as the button ("Names drawn."). |
| `burstConfetti()` | Paper confetti in red, gold, emerald and kraft. Only for drawing names and unwrapping your match. |
| `Alert` | Inline errors (`destructive`) and notices. |
| `Badge` | Status in words: `secondary` for settled ("Names drawn", "Organiser"), `outline` for waiting ("Waiting for the draw", "You"). |
| `Spinner` | Inside the button that's working. |
| `Skeleton` | Loading, in the shape of what's coming. |
| `Empty` | Every list that can be empty: a plain pine icon, a title and one action. No circle behind the icon. |

### Your match (`WrappedGift`)

After the draw, your match arrives as a kraft-paper gift with a red ribbon and bow, and the line "Names are drawn. Who did you get?" With **Unwrap it**, the ribbons slide off, the bow pops away, confetti bursts from the button and the name pops in. Focus moves to the one heading inside, "You're buying for Holly Berry", so keyboard and screen-reader users land on it and hear it. The browser remembers that *you* opened *this draw*: someone else signing in on the same device, or a redraw, starts wrapped. The remembered flag never holds the match. Until then the contents are `inert` and invisible.

## 6. Interaction States

| State | Treatment |
| --- | --- |
| Hover | Primary darkens and its icon wiggles. Secondary mixes 5% foreground. Outline and ghost fill with `--muted`. Tags sway. Linked cards fill with `--accent`. |
| Focus | `:focus-visible` shows a 3px `--ring` at 50%: emerald on panels, white on the stage, ink on kraft. Never removed. |
| Active | Buttons squish to 97%. |
| Selected / current | A `secondary` pill plus `aria-current` / `aria-checked`. |
| Disabled | 50% opacity, with the reason nearby ("You need at least three people to draw names"). |
| Loading | A `Spinner` in the button. The rest stays usable. |
| Invalid | `aria-invalid` turns the edge and ring `--destructive`. |

**Motion** (tokens in `@theme`: `--ease-spring`, `--ease-out-soft`, `animate-*`):

| Moment | What moves | Trigger |
| --- | --- | --- |
| Landing load | The hero tag drops in on its twine and swings to rest (`tag-drop`, 1.4s). Then it flips to a new name every 2.6s (`tag-flip`), pausing while pointed at. | Page load, the one orchestrated moment |
| Stage ambience | 18 faint snowflakes fall slowly (`Snowfall`, 14 to 24s each) | Landing hero only |
| Primary hover | Icon wiggle (`wiggle`, 0.6s) | Hover |
| Press | Squish to 97%, 150ms | Press |
| Tag hover | Sway (`sway`, 1.4s) | Hover |
| Draw names | Confetti burst plus toast | Confirming the draw |
| Unwrap | Ribbons slide off (700ms), bow springs away (500ms), name pops in (`pop`) with confetti | Unwrap it |

`prefers-reduced-motion` turns all of it off: animations and transitions collapse to instant, the tag stops flipping and confetti never fires.

## 7. Forms and Validation

- `FieldGroup` + `Field`, one column on phones. Submit then cancel, together under the last field.
- Mark optional fields as "(optional)" or "Optional." Required is the default.
- Validate on the server (with a membership check); HTML attributes are only a convenience.
- Form errors show as a `destructive` `Alert` at the top, in words that say what to do: "Add a name for the group." Field errors use `data-invalid` + `aria-invalid` + `FieldError`.
- Keep what people typed when a submission fails.

## 8. Empty, Loading, and Error States

- **Empty:** an invitation to act, in the app's voice. "No gift swaps yet. Start one for the family or the office, or open the invite link someone sent you." One button.
- **Loading:** `Suspense` with `PageSkeleton` (the hero, with its title when known, plus two card skeletons) or `CardsSkeleton` when the hero is already drawn.
- **Errors:** plain and specific, never festive or apologetic. The page error says "Something went wrong on our side" with Try again. Not found says "Nothing here" and never confirms whether a group exists.

## 9. Accessibility

- WCAG 2.2 AA: every pair above is checked in both themes.
- One `h1` per page, in `PageHero`, inside `main`.
- Everything works by keyboard with a visible focus ring. Icon-only buttons have an `aria-label`; decorative art (tags, snow, ribbons, confetti) is `aria-hidden`.
- Status is always in words, never colour alone.
- Touch targets are 44px; `sm` row actions get at least 8px of spacing.
- The body face was chosen for legibility. Body text is never under 16px, and only badges use 12px.
- Motion respects `prefers-reduced-motion`. Light is the default theme, and both themes meet contrast.

## 10. Content and Microcopy

- **Voice:** a friend running the family Secret Santa. Warm, specific, second person, lightly cheeky. Use the real vernacular: "Who did you get?", "the family chat", "the hat does the drawing".
- **Be specific, not salesy:** "Links to the exact jumper are very welcome", not "Effortless wish list management."
- **Errors are never festive.** Say what happened and what to do: "You need at least three people to draw names. Invite one more."
- **Buttons start with a verb and keep their name** through the flow: "Draw names" leads to "Names drawn." Unwrapping says "Unwrap it".
- At most one exclamation mark per screen. No arrows (→) in buttons. No middle-dot strings (A · B · C) in the interface.
- **Never reveal or hint at a match** outside the giver's own wrapped gift.

## 11. Implementation Guidelines

- **Tokens only.** Colours, type, spacing, radius and shadows come from `globals.css` tokens and utilities. A hex value, `rgb()`, or an arbitrary `text-[…]` / `rounded-[…]` / `shadow-[…]` in a component is a bug. Motion timing (`[animation-delay:…]`) and positions computed from data (snowfall) are the only arbitrary values allowed.
- **Change a token in both places:** `globals.css` and this file, with a changelog line.
- **Restyle primitives at the source** (`src/components/ui/*`). `className` on a component is for layout.
- **Dark surfaces use the scopes** (`surface-stage`, `surface-kraft`). Never add `text-white` or `dark:` colour overrides in a component.
- **Themes:** dark tokens live in `.dark` in `globals.css`. Only `ThemeScript` and `ThemeToggle` touch the `.dark` class.
- **New pages** start from `PageHero` + `PageBody` in `Suspense` with a skeleton.
- **Gift materials** come from the shared components (`GiftTag`, `WrappedGift`, `Snowfall`, `burstConfetti`). Don't redraw a tag or ribbon inline.
- **Icons:** lucide, only where they help scanning, inline at `size-4` or `size-5`. Never in a decorative circle.
- **Sanctioned exceptions to "tokens only":**
  - `src/lib/brand.ts` repeats the light tokens as hex for preview images (`opengraph-image.tsx`), which can't read CSS variables. Preview images use the vendored font files in `assets/`.
  - `src/app/icon.svg` carries its own hex values.
  - `src/components/legal-blank.tsx` is deliberately bright yellow.

## 12. Do / Don't Examples

| Do | Don't |
| --- | --- |
| `<h1 className="type-display">Who did you get?</h1>` | "Effortless Secret Santa for modern teams", or one word in red |
| Steps as tilted `GiftTag`s on a twine garland | Three identical cards, each with an icon in a circle |
| Your match wrapped in kraft and ribbon, opened with "Unwrap it" | A big gradient card with the name already showing |
| `type-kicker`: "Organised by you" | An uppercase, tracked-out eyebrow label |
| Perforated (dashed) lines between promises | Hairline rules and middle-dot meta strings |
| Confetti when names are drawn | Confetti on page load, or fade-up on every section |
| A tag that sways when you touch it | Every card lifting on hover |
| `<Button>Draw names</Button>`, the only red button on screen | Two red buttons side by side |
| Errors that say what to do | A pun in an error message |
| `className="w-full sm:w-auto"` | `className="bg-red-600 text-white rounded-md"` |

## 13. Changelog

| Date | Change |
| --- | --- |
| 2026-11-30 | **Evergreen.** First design system from the "Xmas Wish" reference: pine stage, white type, Santa-red pills, white panels on a mint canvas, Inter. Replaces "Candy Cane". Light became the default theme, with a Light / Dark selector in the header. |
| 2026-11-30 | **Wrapped.** Reworked after review: Evergreen read as templated. Research into 2026 award-winning and anti-AI-slop design led to gift-wrap materials (kraft tags on twine, ribbon, felt texture, perforation). Type changed to Bricolage Grotesque and Atkinson Hyperlegible Next. New festive copy ("Who did you get?"). Motion added: the flipping hero tag, snowfall, button wiggle and squish, swaying tags, confetti, and an unwrap reveal for your match. Removed: the gradient stat card, uppercase eyebrows, icon circles and the emerald feature card. |
| 2026-12-09 | **Your match:** the opened gift is remembered per person and per draw, and unwrapping moves focus to "You're buying for Holly Berry" (one `h2`, ink-on-kraft focus ring). Its kicker is now `type-kicker` at 16px; `text-sm` had been overriding it. No token changes. |
