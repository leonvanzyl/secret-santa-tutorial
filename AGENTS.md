# AGENTS.md

Guidelines for anyone, human or AI agent, making changes to this project.

# Secret Santa

A free, lightweight Secret Santa app for families, friends and teams: start a group, share an invite link, write wish lists, draw names, and see only your own match.

## Design system

- **The app uses the design system in [DESIGN.md](DESIGN.md) for all pages and components.** Read it before creating or changing any page or component, and follow it.
- Colours, type, spacing, radius and shadows come from its tokens in `src/app/globals.css`, never from a value written into a component.
- New pages start from `PageHero` + `PageBody`. Restyle a shadcn component by editing its variants in `src/components/ui`, not by overriding colours in `className`.
- A change to the design system updates `DESIGN.md` and `globals.css` together, with a line in the DESIGN.md changelog.

## Workflow

- All changes require a GitHub issue. If an issue does not exist, create it.
- All changes should be made on a feature branch, with a resulting pull request once done.
- Never change the `main` / `master` branch directly.
- Attach test evidence and screenshots to the pull request.

## Services and environment variables

- Use the Vercel CLI to set up any project dependencies (database, storage and other services) for the development, preview and production environments.
- Manage environment variables on the user's behalf with the Vercel CLI. Add them with `vercel env add`, check them with `vercel env ls`, and refresh the local copy with `pnpm env:pull`, which writes `.env.local`. Don't ask the user to set them in the dashboard, and don't hand-edit `.env*` files.
- When piping a value into `vercel env add`, use `printf '%s'`. `echo` adds a trailing newline, and the newline becomes part of the stored value.
- Preview and development never point at the production database.

## Project context

Refer to [VISION.md](VISION.md) for the project goals, who it's for, and the wish list.

## Stack

Next.js (App Router, Cache Components) · TypeScript · Tailwind · shadcn/ui (Base UI) · Drizzle · Postgres (Neon, provisioned through Vercel) · Better Auth (Google, and email and password)

## Commands

- `pnpm env:pull`: refresh `.env.local` from Vercel's development environment
- `pnpm dev`: run the app at http://localhost:3000
- `pnpm build`: apply migrations, then build
- `pnpm lint` / `pnpm typecheck`
- `pnpm db:generate`: write a migration from a schema change. Read the SQL before applying it.
- `pnpm db:migrate`: apply migrations

## Conventions

- Schema changes go through `db:generate` then `db:migrate`. Never `drizzle-kit push`.
- Every app table has a random UUID primary key. Better Auth's generated tables stay exactly as generated, so any column that points at a user is `text`.
- Every query is scoped to the signed-in user and checks group membership on the server. Hiding a button is not a permission check.
- A match is only ever read for its giver. No page, query, log entry or admin screen may show who drew whom.
- Anything the app does on someone's behalf is written to the activity log through `logActivity()`, without match details.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
