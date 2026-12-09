# Secret Santa

A free, lightweight Secret Santa for families, friends and teams. Someone starts a group and shares one invite link, everyone writes a wish list, and the organiser draws names. Each person sees only who they're buying for.

See [VISION.md](VISION.md) for the goals, [DESIGN.md](DESIGN.md) for the look, and [AGENTS.md](AGENTS.md) for how changes are made.

## What it does

- Sign in with Google, or make an account with your name, email and a password (at least 8 characters). No email is sent, so there's no password reset yet, and Google never signs in to an account that already uses a password for the same email.
- Start a group with a name, spending limit, exchange date and note, then share its invite link.
- Keep a wish list per group, with optional shop links and notes. Everyone in the group can see the lists.
- Add couple rules: two people who won't draw each other.
- Draw names once at least three people have joined. Nobody draws themselves, couple rules are always respected, and an impossible draw is explained rather than forced.
- See your own match and their wish list, and nobody else's. The organiser can cancel and redo the draw, remove people, and edit or delete the group.
- Settings: your name, how you sign in, where you're signed in, download your data, delete your account. Accounts whose Google email is listed in `ADMIN_EMAILS` are admins and get a system page showing setup and activity. It never shows who drew whom.

## Stack

Next.js (App Router, Cache Components) · TypeScript · Tailwind · shadcn/ui (Base UI) · Drizzle · Postgres on Neon (through Vercel) · Better Auth

## Running it locally

Environment variables live in Vercel and are managed with the Vercel CLI (see AGENTS.md). You need the Vercel CLI, signed in, and this folder linked to the `secret-santa-tutorial` project.

```bash
pnpm install
pnpm env:pull      # writes .env.local from Vercel's development environment
pnpm db:migrate    # applies any pending migrations to the development database
pnpm dev           # http://localhost:3000
```

To try the app without a Google account, make an account with an email and password on the sign-in page.

## Environment variables

| Name | What it's for | Where |
| --- | --- | --- |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` (and other `PG*` / `POSTGRES_*`) | The Neon database. The app uses the pooled URL; migrations use the unpooled one. | Set by the Neon integration. One database for development and preview, a separate one for production. |
| `BETTER_AUTH_SECRET` | Signs sessions. | A different value in each environment. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in. | All environments (one OAuth client). |
| `OAUTH_PROXY_SECRET` | Lets Google sign-in work on preview deployments by routing the callback through production. | Preview and production, same value. |
| `ADMIN_EMAILS` | Comma-separated Google emails that get the admin role when their account is created. Only Google-verified emails count, so email and password accounts never qualify. Unset means nobody is admin. Changing it doesn't change accounts that already exist. | All environments. |

Email and password sign-in needs nothing beyond `BETTER_AUTH_SECRET` and the database.

The site's own address comes from Vercel's system variables, so there's nothing to set for it.

## Tests

```bash
pnpm test          # unit tests (Vitest): the draw, link validation, who gets admin, and email sign-in (Google never takes over a password account)
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, the unit tests and a production build on every pull request. The build applies migrations first, so CI gives it a temporary Postgres of its own.

## Database changes

```bash
pnpm db:generate   # write a migration from a schema change, then read the SQL
pnpm db:migrate    # apply it
```

Never `drizzle-kit push`. `pnpm build` applies pending migrations before building, so each deploy migrates its own database.
