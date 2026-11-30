# Design system — Secret Santa

**Candy Cane.** Secret Santa should feel like opening a card from someone who likes you: warm, a little playful, and over quickly. People use it on their phones, in between other things, a few times each December. So it should be clearly festive without being tacky, and simple enough that a grandparent can join from a WhatsApp link. It is not a productivity tool: no dashboards full of numbers, no dense tables, no glitter, no snowfall animation.

## Colour

Set in `src/app/globals.css`. Never write a colour in a component.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--background` / `--foreground` | warm off-white `oklch(0.985 0.008 75)` / warm near-black `oklch(0.24 0.02 30)` | deep pine `oklch(0.2 0.02 160)` / snow `oklch(0.96 0.01 75)` | Page base and body text |
| `--card` / `--card-foreground` | `oklch(0.997 0.004 75)` / as foreground | `oklch(0.24 0.022 160)` / as foreground | Cards and dialogs |
| `--primary` / `--primary-foreground` | candy red `oklch(0.55 0.21 25)` / off-white | bright candy red `oklch(0.68 0.19 22)` / deep pine | Primary buttons, links, the one thing per screen |
| `--secondary` / `--secondary-foreground` | pine mist `oklch(0.95 0.025 150)` / pine green `oklch(0.36 0.07 160)` | `oklch(0.3 0.04 160)` / `oklch(0.92 0.03 150)` | Secondary buttons, badges, "you're in" states — the pine green half of the candy cane |
| `--accent` / `--accent-foreground` | `oklch(0.94 0.03 150)` / `oklch(0.32 0.06 160)` | `oklch(0.32 0.045 160)` / `oklch(0.94 0.02 150)` | Hover and selected surfaces |
| `--muted` / `--muted-foreground` | `oklch(0.955 0.012 75)` / `oklch(0.5 0.02 40)` | `oklch(0.27 0.02 160)` / `oklch(0.75 0.02 100)` | Secondary surfaces, dates, help text |
| `--border` / `--input` | `oklch(0.9 0.015 60)` | `oklch(1 0 0 / 12%)` / `oklch(1 0 0 / 16%)` | Card and input edges, separators |
| `--ring` | candy red | bright candy red | Focus outlines |
| `--destructive` | crimson `oklch(0.5 0.2 20)` | `oklch(0.7 0.18 20)` | Delete, remove and cancel-the-draw only — never for emphasis |

Red and green each have one job. Red is for the action you came to do. Green is for things that are settled: you've joined, names are drawn, a wish list has items.

## Type

- **Everything:** Poppins, loaded in `src/app/layout.tsx` via `next/font/google` (weights 400, 500, 600, 700). Headings are 600, body is 400.
- **Body:** 16px with a 1.5 line height. Never smaller than 14px.
- **Scale:**
  - `text-sm`: dates, help text, badges
  - `text-base`: body and form fields
  - `text-lg`: card titles
  - `text-2xl`: page titles
  - `text-4xl` to `text-5xl`: landing page headline only
- Use sentence case for headings and buttons.

## Shape and space

- **Radius:** `--radius: 1rem`. Big, soft corners everywhere. Every component inherits it; nothing sets its own.
- **Content width:** app pages are `max-w-3xl` and the landing page is `max-w-5xl`. Both are centred, with `px-4` on narrow screens.
- **Phones first:** every screen is designed at 375px wide, then widened. Touch targets are at least 44px tall.
- **Rhythm:** 4 / 8 / 12 / 16 / 24 / 32 / 48 (`gap-1` `gap-2` `gap-3` `gap-4` `gap-6` `gap-8` `gap-12`). Stick to them.

## Components

- shadcn/ui (Base UI), added as needed. A component that exists there is never hand-rolled.
- **One primary button per screen.** Everything else is `secondary`, `outline` or `ghost`.
- **Cards** group one concern each, with their own action. Examples: a group, your match, your wish list.
- **Every list has an empty state** in the app's own voice, built with `Empty`. Never a blank panel.
- **Every destructive action confirms** in an `AlertDialog` and says what will be lost.
- **Icons** come from lucide, and only where they help scanning. One gift icon is charming. Twelve is clip art.

## Voice

- Warm, short and second person. Light festive wordplay is welcome in headings and empty states, for example: "Nobody's here yet. Send the invite link to get the party started."
- Errors are never festive. They say what happened and what to do next, for example: "You need at least three people to draw names. Invite one more." Never "An error occurred."
- At most one exclamation mark per screen.
- Never reveal or hint at a match anywhere except on the giver's own match card.

## Never

- A hex, `rgb()`, or `oklch()` value inside a component. Tokens only.
- A font other than Poppins.
- A one-off radius, shadow or spacing value.
- A colour that only works in one of the two modes.
- Snow, glitter, confetti, or any animation that plays on its own.

Two sanctioned exceptions to "tokens only":

- `src/lib/brand.ts` repeats the light-mode tokens as hex values for generated preview images (`opengraph-image.tsx`), which can't read CSS variables. Change it together with `globals.css`.
- `src/components/legal-blank.tsx` is deliberately bright yellow, so an unfilled legal detail can't blend in.
