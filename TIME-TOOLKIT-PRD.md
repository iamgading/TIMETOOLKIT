# ⚙️ Time Toolkit — PRD (Product Requirements Document)

**Owner:** Gading (Personal Use)  
**Version:** 1.0  
**Date:** June 2026

---

## 1. Vision & Purpose

Time Toolkit is a **personal productivity web app** built specifically for Gading — a college student juggling coursework, projects, side projects, and personal growth. It's not a generic productivity app; it's a daily operating system designed around his actual schedule, prayer times, energy patterns, and goals.

**Core philosophy:** Consistency over intensity. Small wins compound. The app should make it *easier* to do the right thing than to scroll mindlessly.

**Target user:** Solo user (Gading only). No multi-user, no teams, no social features. Auth exists purely for data security.

---

## 2. Tech Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Frontend | **Next.js 14+ (App Router)** | SSR, file-based routing, familiar stack |
| Styling | **Tailwind CSS** | Utility-first, responsive, fast iteration |
| Language | **TypeScript** | Type safety, better DX |
| Database | **Supabase (Free Tier)** | Postgres, Auth, realtime, 500MB free |
| Hosting | **Vercel** | Free tier, instant deploys, edge |
| State | **Zustand** or React Context | Lightweight, no boilerplate |
| Date/Time | **date-fns** | Lightweight date manipulation |
| Icons | **Lucide React** | Clean, consistent icon set |
| Charts | **Recharts** | Simple charts for stats |

**Supabase Free Tier limits (more than enough for personal use):**
- 500MB database storage
- 1GB file storage
- 50,000 monthly active users
- Unlimited API requests
- 2 Edge Functions

---

## 3. Design System & UI Guidelines

### 3.1 Design Philosophy

The UI should feel like a **personal tool you built for yourself** — not a SaaS product, not an AI demo. Think: Obsidian meets Linear meets a well-worn notebook.

### 3.2 Visual Direction

- **Color palette:** Dark mode primary (with optional light mode toggle). Use a deep navy/charcoal base (`#0f1117`, `#1a1d27`) with muted accent colors.
- **Accent colors:**
  - Primary action: Indigo (`#6366f1`)
  - Success/done: Teal (`#14b8a6`)
  - Warning/urgent: Amber (`#f59e0b`)
  - Danger/overdue: Rose (`#f43f5e`)
  - Info/neutral: Slate blue (`#64748b`)
- **Typography:** Inter for body text, JetBrains Mono for timers/numbers/data. No decorative fonts.
- **Border radius:** 8–12px for cards, 6px for buttons, 20px for pills/badges.
- **Spacing:** Tailwind spacing scale consistently. Generous whitespace.
- **Animations:** Subtle transitions only (150–200ms). No bouncing, no sliding panels, no confetti.

### 3.3 Anti-"AI Look" Checklist

Avoid these patterns:
- ❌ Gradient text or gradient backgrounds
- ❌ Glass morphism / frosted glass cards
- ❌ Excessive emoji in headings
- ❌ Neon glow effects
- ❌ Cards with shadows AND borders AND rounded corners AND hover scale
- ❌ Hero sections with meaningless taglines
- ❌ Centered-everything layouts

Instead:
- ✅ Left-aligned content with clear hierarchy
- ✅ Flat, matte surfaces with subtle borders
- ✅ Monospace numbers for data/time
- ✅ Dense-but-readable information display
- ✅ Keyboard-friendly interactions
- ✅ Empty states that guide action, not decorate

### 3.4 Responsive Design

- **Mobile-first** (360px minimum width)
- **Breakpoints:** sm (640px), md (768px), lg (1024px)
- **Navigation:** Bottom tab bar on mobile, sidebar on desktop
- **Touch targets:** Minimum 44px on mobile
- **No horizontal scrolling** ever

---

## 4. Features

### 4.1 Authentication (Simple)

- Supabase Auth with email/password (Gading's account only)
- Optional: Magic link login
- Persistent session, auto-refresh tokens
- Protected routes — redirect to login if unauthenticated
- No registration page needed (seed the account manually via Supabase dashboard)

### 4.2 Dashboard (Home)

The landing page after login. A daily command center, not a vanity metrics dashboard.

**Content:**
- **Today's date + day** (prominent, Indonesian locale: "Senin, 16 Juni 2026")
- **Prayer time indicators** — next upcoming prayer with countdown
- **Daily focus question:** "Apa 1 hal terpenting hari ini?" — editable text field saved to DB
- **Quick stats row:**
  - Focus sessions completed today
  - Tasks completed today
  - Current streak (consecutive days with ≥1 focus session)
  - Journal status (written / not written)
- **Today's schedule** — compact view of daily plan blocks with completion status
- **Quick action buttons:** Start Focus, Add Task, Open Journal

### 4.3 Focus Timer (Pomodoro)

Structured focus timer. Research shows the brain works best in 25–90 minute intervals followed by breaks.

**Core Features:**
- **Timer modes:**
  - Focus: 25 min (default), configurable to 30/45/60/90 min
  - Short break: 5 min
  - Long break: 15 min (after every 4 focus sessions)
- **Auto-progression:** Focus → Short Break → Focus → ... → Long Break (after 4 cycles)
- **Session tracking:** Log every completed session to DB:
  - `started_at`, `ended_at`, `duration_minutes`, `mode`, `completed`, `label` (optional — what you worked on)
- **Visual progress:** Circular progress ring with monospace time remaining
- **Session dots:** 4 dots per cycle, fill as sessions complete
- **Sound notification:** Subtle chime when timer ends (Web Audio API)
- **Browser notification:** Optional push notification when timer ends (if tab unfocused)

**Reward & Consistency System:**
- **Daily streak counter:** Consecutive days with ≥1 completed focus session
- **Weekly target:** Set goal (e.g., 20 sessions/week). Show progress bar.
- **Milestone badges** (stored in DB, displayed in stats):
  - 🔥 "First Flame" — 1st session ever
  - 📅 "Week Warrior" — 7-day streak
  - 🏔 "Mountain Mover" — 30-day streak
  - 💯 "Century" — 100 total sessions
  - ⚡ "Lightning Round" — 5 sessions in one day
  - 🌙 "Night Owl" — Session completed after 22:00
  - 🌅 "Early Bird" — Session completed before 06:00
- **Focus Stats:**
  - Total sessions (all time, this week, this month)
  - Average sessions per day
  - Best streak
  - Heatmap calendar (GitHub-style) — focus activity per day
  - Bar chart: sessions per day of week

### 4.4 Daily Planner

Time-blocked daily schedule with date navigation and history.

**Core Features:**
- **Date selector:** Navigate between days (prev/next arrows + date picker)
- **Day display:** Day name + full date in Indonesian locale
- **Time blocks:** Each block has:
  - `time_range` (e.g., "04:30 – 05:30")
  - `label` (e.g., "Deep Work Block 1")
  - `type`: prayer | focus | work | rest | custom
  - `note` (optional short description)
  - `completed` (boolean toggle)
  - `date` (ISO date string)
- **Default template:**

```
04:30 – 05:30  |  Subuh + Morning Routine        | prayer
05:30 – 07:00  |  Deep Work Block 1              | focus    | "Hardest task first"
07:00 – 08:00  |  Breakfast + Prep                | rest
08:00 – 11:45  |  Classes / Study Block           | work
12:00 – 13:00  |  Dzuhur + Lunch                  | prayer
13:00 – 15:00  |  Deep Work Block 2               | focus    | "Project work"
15:15 – 15:45  |  Ashar + Break                   | prayer
15:45 – 17:30  |  Light Work / Review             | work     | "Email, small tasks"
17:45 – 18:15  |  Maghrib + Rest                  | prayer
18:15 – 19:00  |  Exercise / Walk                 | rest
19:00 – 19:30  |  Isya + Dinner                   | prayer
19:30 – 21:30  |  Deep Work Block 3               | focus    | "Side project / creative"
21:30 – 22:30  |  Wind Down + Reading             | rest     | "No screens last 30m"
22:30          |  Sleep                           | rest     | "7+ hours target"
```

- **Template system:** Save/load schedule templates ("Weekday", "Weekend", "Exam Day")
- **Progress bar:** % of blocks completed for the day
- **History:** Browse any past date to see plan and completion status
- **Copy day:** Duplicate a day's plan to another date
- **Color coding:** Each block type has a distinct left-border color accent

### 4.5 Task Priority Matrix (Eisenhower)

4-quadrant priority system.

**Quadrants:**
1. 🔥 **Do Now** — Urgent + Important (red accent)
2. 📅 **Schedule** — Not Urgent + Important (blue accent)
3. 🤝 **Delegate / Quick** — Urgent + Not Important (amber accent)
4. 🗑 **Drop** — Not Urgent + Not Important (gray accent)

**Task properties:**
- `text`, `quadrant`, `completed`, `created_at`, `completed_at`, `due_date` (optional), `date`

**Features:**
- Add task to any quadrant via input + quadrant selector
- Toggle completion (checkbox with strikethrough)
- Delete task
- Drag-and-drop between quadrants (Phase 2, not MVP)
- Filter: all / active only / completed
- Date-scoped: tasks belong to a specific day
- Overdue indicator for tasks past `due_date`

### 4.6 Daily Journal / Notes

Simple daily journaling — one entry per day.

**Entry structure:**
- `date` (unique per user)
- `focus_question` — "Apa 1 hal terpenting hari ini?"
- `journal_body` — free-form text/markdown
- `mood` — emoji picker (😊 😐 😔 😤 🔥)
- `gratitude` — "1 hal yang disyukuri hari ini"
- `reflection` — "Apa yang bisa ditingkatkan besok?"
- `created_at`, `updated_at`

**Features:**
- Auto-save (debounced 2s)
- Markdown support (bold, italic, lists, headers)
- Date navigation (same system as planner)
- History view: scrollable list of past entries with date + mood + preview
- Word count indicator
- Empty state: motivational prompt to start writing

### 4.7 Quick Wins / Habit Toolkit

Research-backed techniques to break procrastination and build momentum.

**Techniques (with research basis):**

1. **2-Minute Rule** (David Allen, GTD)
   - If a task takes <2 minutes, do it immediately.
   - *Action: "Name one 2-min task. Do it now."*

2. **5-Minute Start** (Behavioral activation research)
   - Commit to just 5 minutes. Starting defeats inertia.
   - *Action: "Pick most dreaded task. Set 5-min timer. Just open the file."*

3. **Phone Jail** (Digital minimalism, Cal Newport)
   - Phone in another room or face-down. Out of sight = out of mind.
   - *Action: "Flip your phone now. One block, zero notifications."*

4. **Implementation Intention** (Peter Gollwitzer, 1999 — plans are 2–3x more likely to be followed)
   - "I will [BEHAVIOR] at [TIME] in [LOCATION]"
   - *Action: "Write: 'I will ___ at ___ in ___'"*

5. **Energy Matching** (Ultradian rhythm research — ~90-minute cognitive cycles)
   - Match task difficulty to energy level. Hard when fresh, easy when tired.
   - *Action: "Rate energy 1–5. Pick a task that matches."*

6. **Shutdown Ritual** (Cal Newport, Deep Work)
   - End each workday: review plan, set tomorrow's priority, say "shutdown complete."
   - *Action: "Review today's blocks. Set tomorrow's #1 priority. Close everything."*

7. **Finish Line Trick** (Goal-setting theory, Locke & Latham)
   - Define "done" before starting. Vague goals → infinite procrastination.
   - *Action: "Write: 'Done means ___'. Now work toward that."*

8. **Task Batching** (Context-switching research — ~23 min to refocus after switching)
   - Group similar small tasks in one time block.
   - *Action: "List 3 small same-type tasks. Do them in one 30-min block."*

9. **The 1-3-5 Rule** (Daily planning heuristic)
   - Each day: 1 big thing, 3 medium things, 5 small things. No more.
   - *Action: "Write your 1-3-5 for today."*

10. **66-Day Commitment** (Habit formation research, Phillippa Lally, UCL — avg 66 days to automaticity)
    - New habits take ~66 days of daily repetition to become automatic.
    - *Action: "Pick one habit. Track it for 66 days. Start today."*

**UI:**
- Expandable cards — tap to reveal action prompt
- Each shows: title, 1-line description, research source, action prompt
- "Technique of the Day" featured on dashboard (random rotation)

### 4.8 Statistics & Insights Page

Aggregate data across all features.

**Metrics:**
- **Focus:** Total sessions, total hours, daily average, best streak, heatmap
- **Tasks:** Completion rate per quadrant, total completed this week/month
- **Journal:** Streak of consecutive entries, mood distribution
- **Planner:** Average daily completion rate over last 30 days
- **Overall streak:** Longest consecutive day with ≥1 activity across any feature

**Charts (Recharts):**
- Heatmap calendar (focus sessions per day, 90-day view)
- Bar chart (sessions per day of week)
- Line chart (daily plan completion % over 30 days)
- Pie chart (mood distribution from journal)

---

## 5. Database Schema (Supabase / PostgreSQL)

```sql
-- Enable UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES (extends Supabase Auth)
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT DEFAULT 'Gading',
  weekly_focus_goal INTEGER DEFAULT 20,
  default_focus_duration INTEGER DEFAULT 25,
  theme TEXT DEFAULT 'dark',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- FOCUS SESSIONS
-- ============================================
CREATE TABLE focus_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  duration_minutes INTEGER NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('focus', 'short_break', 'long_break')),
  label TEXT,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_focus_user_date ON focus_sessions(user_id, started_at);

-- ============================================
-- DAILY PLAN BLOCKS
-- ============================================
CREATE TABLE plan_blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  time_range TEXT NOT NULL,
  label TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('prayer', 'focus', 'work', 'rest', 'custom')),
  note TEXT,
  completed BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_plan_user_date ON plan_blocks(user_id, date);

-- ============================================
-- PLAN TEMPLATES
-- ============================================
CREATE TABLE plan_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  blocks JSONB NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TASKS (Eisenhower Matrix)
-- ============================================
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  text TEXT NOT NULL,
  quadrant TEXT NOT NULL CHECK (quadrant IN ('do', 'schedule', 'delegate', 'drop')),
  completed BOOLEAN DEFAULT FALSE,
  date DATE NOT NULL,
  due_date DATE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_tasks_user_date ON tasks(user_id, date);

-- ============================================
-- JOURNAL ENTRIES
-- ============================================
CREATE TABLE journal_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  focus_question TEXT,
  journal_body TEXT,
  mood TEXT CHECK (mood IN ('great', 'good', 'neutral', 'bad', 'angry', 'fire')),
  gratitude TEXT,
  reflection TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);
CREATE INDEX idx_journal_user_date ON journal_entries(user_id, date);

-- ============================================
-- BADGES / ACHIEVEMENTS
-- ============================================
CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  badge_key TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, badge_key)
);

-- ============================================
-- STREAKS
-- ============================================
CREATE TABLE streaks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('focus', 'journal', 'planner', 'overall')),
  current_streak INTEGER DEFAULT 0,
  best_streak INTEGER DEFAULT 0,
  last_active_date DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, type)
);
```

### Row Level Security

```sql
-- Enable RLS on ALL tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE focus_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;

-- Pattern for each table:
-- SELECT:  USING (auth.uid() = user_id)
-- INSERT:  WITH CHECK (auth.uid() = user_id)
-- UPDATE:  USING (auth.uid() = user_id)
-- DELETE:  USING (auth.uid() = user_id)
-- (For profiles table, use 'id' instead of 'user_id')
```

---

## 6. Page Routes

```
/                    → Redirect to /dashboard or /login
/login               → Email + password login
/dashboard           → Daily command center
/focus               → Pomodoro timer + session history
/planner             → Daily planner with date nav
/planner/templates   → Manage schedule templates
/tasks               → Eisenhower priority matrix
/journal             → Daily journal + history
/toolkit             → Quick wins / habit techniques
/stats               → Statistics & insights
/settings            → Profile, preferences, theme
```

**Navigation:**
- **Mobile:** Bottom tab bar — 5 icons (Dashboard, Focus, Planner, Tasks, More)
- **Desktop:** Left sidebar with all links, collapsible to icon-only

---

## 7. Data Layer Patterns

- Use `@supabase/ssr` for Next.js App Router integration
- **Server Components:** `createServerComponentClient` for initial data fetch
- **Client Components:** `createBrowserClient` for mutations and realtime
- **Optimistic updates** for toggles (task completion, block completion)
- **Debounced saves** for journal (2-second delay after last keystroke)
- **Date-scoped queries:** Most pages filter by `date = today` by default
- **Streak calculation:** Run on each focus session completion or journal save

---

## 8. MVP vs Later

### MVP (Build First)
- [ ] Auth (login/logout)
- [ ] Dashboard with today view
- [ ] Focus Timer with session logging
- [ ] Daily Planner with date navigation + completion toggle
- [ ] Task Priority Matrix (CRUD)
- [ ] Daily Journal (CRUD + auto-save)
- [ ] Quick Wins page (static expandable cards)
- [ ] Basic streak tracking (focus + journal)
- [ ] Dark mode
- [ ] Mobile responsive

### Phase 2
- [ ] Statistics page with Recharts
- [ ] Badge/achievement system
- [ ] Plan templates (save/load)
- [ ] Heatmap calendar
- [ ] Light mode toggle
- [ ] Keyboard shortcuts
- [ ] Timer sound effects

### Phase 3
- [ ] PWA (installable, offline)
- [ ] Push notifications
- [ ] Data export (CSV/JSON)
- [ ] Drag-and-drop tasks
- [ ] Weekly review auto-summary

---

## 9. Claude Code Setup

```bash
npx create-next-app@latest time-toolkit --typescript --tailwind --app --src-dir --import-alias "@/*"
cd time-toolkit
npm install @supabase/supabase-js @supabase/ssr date-fns zustand recharts lucide-react
```

```env
NEXT_PUBLIC_SUPABASE_URL=<your-project-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

### Folder Structure
```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── login/page.tsx
│   ├── dashboard/page.tsx
│   ├── focus/page.tsx
│   ├── planner/page.tsx
│   ├── tasks/page.tsx
│   ├── journal/page.tsx
│   ├── toolkit/page.tsx
│   ├── stats/page.tsx
│   └── settings/page.tsx
├── components/
│   ├── layout/          (Sidebar, BottomNav, Header)
│   ├── focus/           (Timer, SessionDots, SessionHistory)
│   ├── planner/         (BlockList, BlockItem, DateNav)
│   ├── tasks/           (Matrix, QuadrantCard, TaskItem)
│   ├── journal/         (Editor, MoodPicker, HistoryList)
│   ├── toolkit/         (TechniqueCard)
│   ├── stats/           (Heatmap, Charts)
│   └── ui/              (Button, Input, Card, Badge, Toast)
├── lib/
│   ├── supabase/        (client.ts, server.ts, middleware.ts)
│   ├── types/           (database.ts — generated types)
│   ├── hooks/           (useTimer, useTasks, useJournal, etc.)
│   ├── store/           (Zustand stores)
│   └── utils/           (dates.ts, streaks.ts, badges.ts)
├── middleware.ts
└── tailwind.config.ts
```

### Key Principles
1. TypeScript strict mode — define types for all DB tables
2. Component-first — each feature is a self-contained folder
3. Mobile-first responsive — start with mobile, scale up
4. Generate Supabase types with `npx supabase gen types typescript`
5. Toast notifications for errors, not browser alerts
6. Skeleton loaders for loading states, not spinners
7. Make it work → make it right → make it fast

---

## 10. Pre-Ship Checklist

- [ ] All pages responsive (360px, 768px, 1024px)
- [ ] RLS policies active on all tables
- [ ] Auto-save working on journal
- [ ] Timer works in background tab
- [ ] Streaks update correctly on day boundaries
- [ ] Empty states guide user to action
- [ ] No console errors in production
- [ ] Favicon + meta tags
- [ ] Vercel deployment working
- [ ] Supabase seed: default plan template + initial profile
