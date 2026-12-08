# HabitP@y Design System (`Docs/Design.md`)

Visual and architectural specification for **HabitP@y**, derived from the reference **2026 Radial Calendar — Neubrutalist** HTML/CSS theme specification.

---

## 1. Dual-Theme Architecture

The app supports two distinct visual modes controlled via `data-theme` on `<html>` (`document.documentElement`) and persisted in `localStorage` under `habitpay_theme`:

- **`light` (Default — Neubrutalist):** High-contrast `2px solid #000000` borders, hard offset shadows, dot-grid background canvas, `Space Grotesk` typography, and vibrant pastel accents.
- **`dark` (`[data-theme="dark"]` — Minimalist Dark):** Flat `#13161a` charcoal canvas without dots or shadows, `#22272d` subtle surfaces, system sans-serif typography, and `#e05656` focal coral-red accents.

---

## 2. Color & Elevation Tokens

### Light Theme — Neubrutalist (`:root`)
| Token | Value | Purpose |
|---|---|---|
| `--bg` | `#fafafa` | Page background |
| `--dot` | `#cbd5e1` | Dot-grid pattern (`radial-gradient(var(--dot) 1.25px, transparent 1.25px)`, `20px × 20px`) |
| `--surface` | `#ffffff` | Header, cards, inputs, default buttons, badges |
| `--ink` | `#0f172a` | Primary text & active labels |
| `--muted` | `#475569` | Secondary labels, dates, subtitles |
| `--border` | `#000000` | `2px` card/header/button borders (`1.1px–1.5px` on radial cells/badges) |
| `--cell-empty` | `#f1f5f9` | Unfilled radial calendar & habit cells (`hover: #e2e8f0`) |
| `--sim-red` | `#ef4444` | Primary CTA & high-completion fill |
| `--sim-red-hover` | `#dc2626` | Primary CTA hover & 100% completion fill |
| `--shadow-card` | `4px 4px 0 #000000` | Header and module card elevation |
| `--shadow-btn` | `3px 3px 0 #000000` | Default button elevation |
| `--shadow-btn-hover` | `1px 1px 0 #000000` | Pressed hover state (`transform: translate(2px, 2px)`) |

#### Neubrutalist Vibrant Accents (Light Only)
- `--acc-yellow`: `#fde047` (Brand pill, accent 0)
- `--acc-blue`: `#93c5fd` (Active segmented button, accent 1)
- `--acc-green`: `#86efac` (Accent 2)
- `--acc-purple`: `#c4b5fd` (Accent 3)
- `--acc-coral`: `#fda4af` (Accent 4)
- `--acc-orange`: `#fdba74` (Accent 5)

### Dark Theme — Minimalist (`:root[data-theme="dark"]`)
| Token | Value | Purpose |
|---|---|---|
| `--bg` | `#13161a` | Flat dark canvas (no dot-grid) |
| `--surface` | `#13161a` | Main card background (borderless / shadowless) |
| `--surface-elevated` | `#22272d` | Controls, buttons, inputs, secondary rows |
| `--ink` | `#eceff1` | Primary text & active inverted button fill |
| `--muted` | `#8d949b` | Weekday labels, subtitles, secondary text |
| `--cell-empty` | `#22272d` | Unfilled radial calendar cells (`stroke: #13161a`, `stroke-width: 3`) |
| `--sim-red` | `#47fdf7` | Primary CTA & 100% completion fill |
| `--sim-red-hover` | `#70fef9` | Primary CTA hover |
| `--shadow-*` | `none` | Zero shadows |

---

## 3. Typography

- **Light Mode Font:** `'Space Grotesk', system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` (weights `500`, `600`, `700`).
- **Dark Mode Font:** `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- **Numeric Precision:** `font-variant-numeric: tabular-nums` on day numbers, percentages, counters, dates, and currency amounts.
- **Scale:**
  - `.brand-pill`: `16px` bold (`-0.02em`) in Light; `20px` bold (`0.02em`) plain text in Dark.
  - `.month-title` / Card headers: `14px` bold uppercase (`0.03em`) in Light; `14px` title case (`0.02em`) in Dark.
  - Buttons: `12.5px` bold.
  - Subtitles: `13px` semibold (`--muted`).
  - Badges: `11px` bold.

---

## 4. Radial Calendar Geometry & Shading Spec

Used on the **Dashboard** (left column) for the **current month**:

### SVG Geometry
- `viewBox="0 0 320 320"`, center `(CX = 160, CY = 160)`, outer radius `RO = 132`.
- 7 angular columns (`TAU / 7`) starting on **Monday** (`MON..SUN`).
- Header badge displays `({daysInMonth} Days)` (e.g. `(31 Days)`).
- Concentric rings (`weeks = ceil((firstOffset + daysInMonth) / 7)`) rendered via polar arc sectors `sector(r0, r1, a0, a1)`.
- Outer weekday ring at `r = RO + 15`.
- Center readout:
  - `.big` (`19px` bold): Current/selected day completion percentage.
  - `.sub` (`8.5px` semibold, `--muted`): Completion summary (`X of Y done`).
- `.today-ring`: `stroke: var(--border)` in Light (`#000`), `stroke: var(--ink)` in Dark (`#eceff1`), `stroke-width: 2.2`.

### Task-Completion Percentage Color Tints
Each day wedge's fill color and day-number ink scale using pure opacity tints (no dark shades) of `#FDE047` in Light mode and `#EF4444` in Dark mode:

| Completion % | Light Fill (`#FDE047` Tints) | Light Text (`.num`) | Dark Fill (`#EF4444` Tints) | Dark Text (`.num`) |
|---|---|---|---|---|
| `0%` (or no tasks) | `#f1f5f9` (`--cell-empty`) | `#0f172a` | `#22272d` (`--cell-empty`) | `#9aa1a8` |
| `1% – 24%` | `rgba(253, 224, 71, 0.22)` | `#0f172a` | `rgba(239, 68, 68, 0.20)` | `#eceff1` |
| `25% – 49%` | `rgba(253, 224, 71, 0.45)` | `#0f172a` | `rgba(239, 68, 68, 0.40)` | `#ffffff` |
| `50% – 74%` | `rgba(253, 224, 71, 0.70)` | `#0f172a` | `rgba(239, 68, 68, 0.62)` | `#ffffff` |
| `75% – 99%` | `rgba(253, 224, 71, 0.88)` | `#0f172a` | `rgba(239, 68, 68, 0.82)` | `#ffffff` |
| `100%` | `#FDE047` | `#0f172a` | `#EF4444` | `#ffffff` |

---

## 5. Layout Structure

1. **Dashboard (Default View):**
   - **Left Column:** Current Month Radial Calendar card (Monday-first grid, `(N Days)` badge, mud-yellow light / coral-red dark shade legend, today ring, clickable days to inspect any date in the month).
   - **Right Column:** Tasks panel for the selected date (defaulting to Today), displaying remaining To-Dos and Habits at the top, live daily completion %, quick-add task input, and completed items shown automatically below with their completion timestamps.
2. **To-Do & Habits:** Dedicated side-by-side management view for all To-Dos and the 30-day Habit matrix.
3. **Payment Tracker:** Expense & income summary KPIs + transaction ledger.
