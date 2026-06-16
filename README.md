# ⚙️ Time Toolkit

A personal productivity operating system — focus timer, daily planner, Eisenhower
task matrix, journal, habit toolkit, and stats. Built for one user (Gading).

Stack: **Next.js 14 (App Router) · TypeScript · Tailwind · Supabase · Zustand · Recharts · date-fns · lucide-react**

---

## 1. Setup

```bash
npm install
cp .env.example .env.local   # fill in your Supabase values
```

`.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

> The app builds with the placeholder values already in `.env.local`, but auth
> and data require a real Supabase project.

## 2. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor →** paste & run [`supabase/schema.sql`](supabase/schema.sql).
   This creates every table, enables RLS, adds per-user policies, and installs a
   trigger that auto-creates a `profiles` row on signup.
3. **Authentication → Users → Add user** — create your account
   (email + password). There is no public registration.
4. *(Optional)* **SQL Editor →** run [`supabase/seed.sql`](supabase/seed.sql)
   (edit the email first) to seed a profile + default `Weekday` plan template.

## 3. Run

```bash
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck  # tsc --noEmit
```

Log in at `/login`. Unauthenticated users are redirected there by the middleware.

## 4. Deploy (Vercel)

1. Push to GitHub, import the repo in Vercel.
2. Add the two `NEXT_PUBLIC_SUPABASE_*` env vars.
3. In Supabase **Authentication → URL Configuration**, add your Vercel domain to
   the redirect allow-list (needed for magic-link login).

---

## Features

| Route | What |
|-------|------|
| `/dashboard` | Daily command center — focus question, prayer countdown, quick stats, schedule, technique of the day |
| `/focus` | Pomodoro timer (background-tab accurate), session logging, streak, weekly target, badges |
| `/planner` | Time-blocked day with date nav, completion toggle, default template, copy-day |
| `/planner/templates` | Save / apply / set-default schedule templates |
| `/tasks` | Eisenhower 4-quadrant matrix, due dates, overdue flags, filters |
| `/journal` | One entry/day, mood, gratitude, reflection, markdown + debounced auto-save |
| `/toolkit` | 10 research-backed anti-procrastination techniques |
| `/stats` | Heatmap, weekday bar, completion line, mood pie, aggregate metrics |
| `/settings` | Profile, weekly goal, default duration, dark/light theme |

## Architecture

```
src/
├── app/
│   ├── (app)/            # authenticated routes (shared sidebar/bottom-nav layout)
│   ├── login/            # public login
│   └── auth/callback/    # magic-link exchange
├── components/           # layout, ui, focus, planner, tasks, journal, toolkit, stats, dashboard
├── lib/
│   ├── supabase/         # browser + server clients, middleware session refresh
│   ├── data/             # focus / planner / journal access + streak & badge logic
│   ├── store/            # Zustand timer store
│   ├── constants/        # plan template, toolkit techniques, quadrants, moods
│   ├── hooks/            # useUser
│   ├── types/            # database types
│   └── utils/            # dates, streaks, badges, markdown, sound, cn
├── middleware.ts         # route protection + session refresh
└── supabase/             # schema.sql, seed.sql
```

- **Streaks** are computed on focus-session completion and journal save
  (`lib/utils/streaks.ts`), idempotent per day.
- **Badges** unlock automatically when a focus session is recorded
  (`lib/utils/badges.ts`).
- **Timer** stores an `endAt` timestamp so it stays accurate in background tabs.
- **Optimistic updates** on task / block toggles; **debounced (2s) auto-save** on journal.
