# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from the `habit-tracker/` directory:

```bash
npm run dev       # Start dev server (Vite HMR)
npm run build     # Production build
npm run preview   # Preview production build
npm run lint      # ESLint
```

No test suite is configured.

## Architecture

Single-page React app (React 19 + Vite), no router — view state is managed in `App.jsx` via a `view` string (`'dashboard'`, `'habits'`, `'agenda'`).

**State layer** — `src/hooks/useHabits.js`  
Single source of truth. Persists to `localStorage` under the key `habit-tracker-data`. All CRUD and completion toggling lives here. No external state library.

**Habit data shape:**
```js
{
  id: string,           // crypto.randomUUID()
  name: string,
  description: string,
  color: string,        // hex, one of 8 preset values
  emoji: string,
  time: string,         // "HH:MM" or ""
  recurrence: {
    type: 'daily' | 'weekly',
    days: number[]      // JS getDay() values (0=Sun, 1=Mon…)
  },
  createdAt: string,    // "YYYY-MM-DD"
  completions: string[] // ["YYYY-MM-DD", …]
}
```

**Date utilities** — `src/utils/streakCalculator.js`  
All date logic is here: streak calculation, week/month grid generation, recurrence filtering (`isHabitScheduledOnDay`). Dates are always stored and compared as `"YYYY-MM-DD"` strings. The locale is `fr-FR` throughout.

**Views:**
- `Dashboard` — stats cards + 7-day completion heatmap per habit
- `HabitCard` (habits view) — per-habit card with toggle, edit, delete
- `HabitForm` — create/edit form; detects mode via presence of `initialValues` prop; `onAdd` vs `onUpdate` callback
- `AgendaView` — navigable monthly calendar + day panel; toggling a past date is allowed

**Streak rule:** a streak is only active if the most recent completion is today or yesterday (`streakCalculator.js:calculateStreak`).
