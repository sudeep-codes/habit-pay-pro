# HabitP@y

A clean, client-side personal productivity and payment tracking workspace built with React, Vite, and Tailwind CSS.

## Modules

1. **Dashboard (`DashboardView` + `RadialMonthCalendar`)**
   - **Left:** Current-month SVG radial calendar with Mon/Sun week toggle, today highlight ring, clickable dates, and percentage-based cell color shading reflecting daily task completion.
   - **Right:** All remaining tasks (To-Dos + Habits) for the selected day, live completion progress bar, and quick-add task input.
2. **To-Do & Habit Tracker (`ProductivityView`)**
   - **To-Do List (`TodoPanel`)**: Daily task list with date assignment, priority flag, status filters (`All`, `Active`, `Done`), and bulk clear for completed items.
   - **Habit Tracker (`HabitPanel`)**: Date-accurate 30-day rolling habit grid with today check-ins, today-ring highlights, completion percentage, and consecutive streak tracking.
3. **Payment Tracker (`PaymentTracker`)**
   - Log expenses and income in `₹` with category, date, and notes.
   - Live summary KPIs (Total Spent, Total Income, Net Balance) and searchable/filterable transaction history.

> Sleep tracking has been removed from this rebuild.

## Design System

See [`Docs/Design.md`](./Docs/Design.md) for the full **Neubrutalist (Light)** and **Minimalist (Dark)** theme specifications, radial calendar geometry, and percentage shading tokens.

## Scripts

```bash
npm run dev      # Start development server
npm run lint     # Run ESLint
npm run build    # Build production bundle
```
