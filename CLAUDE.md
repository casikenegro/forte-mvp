# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev        # Start development server (Next.js on port 3000)
pnpm build      # Production build
pnpm lint       # Run ESLint
pnpm start      # Start production server
```

There are no tests configured in this project.

The backend API runs separately and is expected at `NEXT_PUBLIC_API_URL` (default: `http://localhost:3001/api`).

## Architecture

This is a **Next.js 16 PWA** (App Router) for gym management ("Forte"). The app is a single-page admin panel with client-side state — there is no server-side data fetching or database integration in the frontend; all state lives in `app/page.tsx`.

### Key architectural decisions

- **All state is in `app/page.tsx`**: The root page component holds `members`, `activities`, `classes`, and `plans` in `useState`. State is passed down to view components as props along with handler callbacks. There is no global state manager (no Redux, Zustand, etc.).
- **Authentication is client-side only**: `isAuthenticated` boolean in `page.tsx` controls whether `<LoginForm>` or the main app renders. Login calls `POST /auth/login` to the backend API.
- **Views are tab-based**: The main layout uses shadcn `<Tabs>` to switch between Dashboard, Usuarios, Registrar Usuario, Actividades, and Planes.
- **UI is dark-mode hardcoded**: The `<html>` element has `className="dark"` and body uses `bg-slate-950`. The app does not support light mode in practice, though CSS variables for both are defined in `globals.css`.
- **PWA**: Service worker (`public/sw.js`) is registered only in production. In development, `SWDevCleanup` unregisters any existing service workers to avoid caching issues.

### Component structure

- `components/` — Feature-level view components (one per tab):
  - `dashboard-view.tsx` — Stats and summary cards
  - `users-view.tsx` — Member list with payment status
  - `register-form.tsx` — Member registration form
  - `activities-view.tsx` — Gym activities CRUD
  - `plans-view.tsx` — Training plans builder
  - `create-class-button.tsx` — Modal for scheduling gym classes
  - `login-form.tsx` — Auth form (hardcoded test credentials: `admin` / `admin123`)
- `components/ui/` — shadcn/ui components (generated, do not edit manually)
- `hooks/` — `use-toast.ts` and `use-mobile.ts`
- `lib/utils.ts` — `cn()` helper (clsx + tailwind-merge)

### Styling

- **Tailwind CSS v4** with `tw-animate-css` — configured via `app/globals.css` (no `tailwind.config.js`)
- **shadcn/ui** (New York style, neutral base color) — add components via `pnpm dlx shadcn@latest add <component>`
- Path alias `@/` maps to the project root

### Data types

Key types are defined in `app/page.tsx` and exported for use in view components:
- `Member` — gym member with membership tier (`básica | premium | vip`) and status (`activo | vencido`)
- `TrainingPlan` — plan referencing activity or class IDs
- `Activity` (defined in `activities-view.tsx`) — gym activity/service
- `GymClass` (defined in `create-class-button.tsx`) — scheduled class linked to an activity
