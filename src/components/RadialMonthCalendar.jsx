import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { getDayCompletionStats, getCompletionShade, toLocalDateKey } from '../utils/storage';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const WD_MON = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const TAU = Math.PI * 2;
const CX = 160;
const CY = 160;
const RO = 132;

const pt = (r, a) => [CX + r * Math.sin(a), CY - r * Math.cos(a)];
const fmt = (p) => p.map((n) => n.toFixed(1)).join(' ');
const sector = (r0, r1, a0, a1) =>
  `M${fmt(pt(r1, a0))}A${r1.toFixed(1)} ${r1.toFixed(1)} 0 0 1 ${fmt(pt(r1, a1))}L${fmt(
    pt(r0, a1)
  )}A${r0.toFixed(1)} ${r0.toFixed(1)} 0 0 0 ${fmt(pt(r0, a0))}Z`;

const LEGEND_STEPS = [
  { label: '0%', pct: 0, hasTasks: false },
  { label: '1–24%', pct: 15, hasTasks: true },
  { label: '25–49%', pct: 35, hasTasks: true },
  { label: '50–74%', pct: 60, hasTasks: true },
  { label: '75–99%', pct: 85, hasTasks: true },
  { label: '100%', pct: 100, hasTasks: true },
];

const RadialMonthCalendar = ({
  theme,
  todos,
  habits,
  selectedDateKey,
  onSelectDate,
}) => {
  const now = new Date();
  const [viewYear, setViewYear] = useState(() => now.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => now.getMonth());
  const [showPicker, setShowPicker] = useState(false);
  const [slideDir, setSlideDir] = useState(null);

  const todayKey = toLocalDateKey(now);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const isCurrentMonth = viewYear === currentYear && viewMonth === currentMonth;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const goToCurrentMonth = () => {
    const targetVal = currentYear * 12 + currentMonth;
    const currentVal = viewYear * 12 + viewMonth;
    setSlideDir(targetVal > currentVal ? 'next' : 'prev');
    setViewYear(currentYear);
    setViewMonth(currentMonth);
    onSelectDate(todayKey);
    setShowPicker(false);
  };

  const touchStartRef = useRef(null);
  const [showShadeInfo, setShowShadeInfo] = useState(false);
  const infoTimerRef = useRef(null);

  const selectMonthDate = (y, m) => {
    if (y === currentYear && m === currentMonth) {
      onSelectDate(todayKey);
    } else {
      onSelectDate(`${y}-${String(m + 1).padStart(2, '0')}-01`);
    }
  };

  const goPrevMonth = () => {
    setSlideDir('prev');
    const nextM = viewMonth === 0 ? 11 : viewMonth - 1;
    const nextY = viewMonth === 0 ? viewYear - 1 : viewYear;
    setViewYear(nextY);
    setViewMonth(nextM);
    selectMonthDate(nextY, nextM);
  };

  const goNextMonth = () => {
    setSlideDir('next');
    const nextM = viewMonth === 11 ? 0 : viewMonth + 1;
    const nextY = viewMonth === 11 ? viewYear + 1 : viewYear;
    setViewYear(nextY);
    setViewMonth(nextM);
    selectMonthDate(nextY, nextM);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNextMonth();
      else goPrevMonth();
    }
  };

  useEffect(() => {
    return () => {
      if (infoTimerRef.current) clearTimeout(infoTimerRef.current);
    };
  }, []);

  const handleShowShadeInfo = () => {
    if (infoTimerRef.current) {
      clearTimeout(infoTimerRef.current);
      infoTimerRef.current = null;
    }
    if (showShadeInfo) {
      setShowShadeInfo(false);
      return;
    }
    setShowShadeInfo(true);
    infoTimerRef.current = setTimeout(() => {
      setShowShadeInfo(false);
      infoTimerRef.current = null;
    }, 7000);
  };

  // Monday-first week offset
  const firstOffset = useMemo(() => {
    const jsDay = new Date(viewYear, viewMonth, 1).getDay();
    return (jsDay + 6) % 7;
  }, [viewYear, viewMonth]);

  const weeks = Math.ceil((firstOffset + daysInMonth) / 7);
  const cellSize = 6.5;
  const band = 40 + cellSize * 6;
  const ri = RO - band;
  const t = band / weeks;
  const fontSize = Math.max(6.5, Math.min(11, t * 0.56));

  const dayCells = useMemo(() => {
    const cells = [];
    for (let i = 0; i < weeks * 7; i++) {
      const day = i - firstOffset + 1;
      if (day < 1 || day > daysInMonth) continue;

      const w = (i / 7) | 0;
      const c = i % 7;
      const a0 = (c * TAU) / 7;
      const a1 = ((c + 1) * TAU) / 7;
      const r0 = ri + w * t;
      const d = sector(r0, r0 + t, a0, a1);
      const labelPt = pt(r0 + t / 2, a0 + TAU / 14);

      const dateKey = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(
        2,
        '0'
      )}`;
      const stats = getDayCompletionStats(dateKey, todos, habits);
      const shade = getCompletionShade(stats.pct, stats.total > 0, theme);

      cells.push({
        day,
        dateKey,
        d,
        x: labelPt[0].toFixed(1),
        y: labelPt[1].toFixed(1),
        stats,
        shade,
        isToday: dateKey === todayKey,
        isSelected: dateKey === selectedDateKey,
      });
    }
    return cells;
  }, [weeks, firstOffset, daysInMonth, ri, t, viewYear, viewMonth, todos, habits, theme, todayKey, selectedDateKey]);

  const selectedStats = useMemo(
    () => getDayCompletionStats(selectedDateKey, todos, habits),
    [selectedDateKey, todos, habits]
  );

  const todayCell = dayCells.find((c) => c.isToday);
  const selectedCell = dayCells.find((c) => c.isSelected);

  return (
    <section className="nb-card flex flex-col h-full min-h-[420px] lg:min-h-0 relative">
      <div
        className="nb-card-header px-3 py-2 flex items-center justify-between gap-2 relative"
        style={{ background: 'var(--acc-yellow)' }}
      >
        <button
          type="button"
          onClick={goPrevMonth}
          aria-label="Previous month"
          className="nb-btn p-1 inline-flex items-center justify-center shrink-0"
        >
          <ChevronLeft size={12} />
        </button>

        <button
          type="button"
          onClick={() => setShowPicker((open) => !open)}
          className="nb-card-title px-1.5 py-0.5 rounded-md hover:opacity-75 transition-opacity cursor-pointer inline-flex items-baseline gap-1.5"
          aria-label="Select month and year"
          aria-expanded={showPicker}
        >
          <span>
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          <span className="text-[11px] font-bold tabular-nums">({daysInMonth} Days)</span>
        </button>

        <button
          type="button"
          onClick={goNextMonth}
          aria-label="Next month"
          className="nb-btn p-1 inline-flex items-center justify-center shrink-0"
        >
          <ChevronRight size={12} />
        </button>

        {/* Month & Year Picker Popover */}
        <div
          className={`absolute top-full left-3 mt-2 z-30 w-64 p-3 rounded-xl border-2 backdrop-blur-md transition-all duration-200 ease-out origin-top-left ${
            showPicker
              ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
          }`}
          style={{
            background:
              theme === 'dark' ? 'rgba(27, 32, 40, 0.92)' : 'rgba(255, 255, 255, 0.92)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between mb-2.5">
            <button
              type="button"
              onClick={() => setViewYear((y) => y - 1)}
              className="nb-btn p-1"
              aria-label="Previous year"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-sm font-bold tabular-nums">{viewYear}</span>
            <button
              type="button"
              onClick={() => setViewYear((y) => y + 1)}
              className="nb-btn p-1"
              aria-label="Next year"
            >
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {SHORT_MONTHS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setViewMonth(idx);
                  selectMonthDate(viewYear, idx);
                  setShowPicker(false);
                }}
                className={`nb-btn py-1 text-xs ${idx === viewMonth ? 'active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="flex-1 min-h-0 p-3 flex items-center justify-center touch-pan-y overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <svg
          key={`${viewYear}-${viewMonth}`}
          viewBox="0 0 320 320"
          className={`cal-svg max-h-[430px] ${
            slideDir === 'next'
              ? 'cal-slide-next'
              : slideDir === 'prev'
                ? 'cal-slide-prev'
                : ''
          }`}
          role="img"
          aria-label={`${MONTH_NAMES[viewMonth]} ${viewYear} completion calendar`}
        >
          {dayCells.map((cell) => (
            <g key={cell.dateKey} onClick={() => onSelectDate(cell.dateKey)}>
              <path d={cell.d} className="cell-arc" style={{ fill: cell.shade.fill }}>
                <title>
                  {cell.dateKey}: {cell.stats.completed}/{cell.stats.total} completed (
                  {cell.stats.pct}%)
                </title>
              </path>
              <text
                x={cell.x}
                y={cell.y}
                className="cal-num"
                style={{ fontSize: `${fontSize.toFixed(1)}px`, fill: cell.shade.text }}
              >
                {cell.day}
              </text>
            </g>
          ))}

          {selectedCell && !selectedCell.isToday && (
            <path d={selectedCell.d} className="selected-ring" />
          )}
          {todayCell && <path d={todayCell.d} className="today-ring" />}

          {WD_MON.map((label, idx) => {
            const p = pt(RO + 15, ((idx + 0.5) * TAU) / 7);
            return (
              <text key={label} x={p[0].toFixed(1)} y={p[1].toFixed(1)} className="cal-wd">
                {label}
              </text>
            );
          })}

          <text x={CX} y={CY - 7} className="cal-big">
            {selectedStats.total > 0 ? `${selectedStats.pct}%` : '0%'}
          </text>
          <text x={CX} y={CY + 12} className="cal-sub">
            {selectedStats.total > 0
              ? `${selectedStats.completed} of ${selectedStats.total} done`
              : 'No tasks logged'}
          </text>
        </svg>
      </div>

      {/* Footer: "To Date" (only when not on current month) + 7s Info Button */}
      <div
        className={`px-4 py-2 flex items-center border-t ${
          isCurrentMonth ? 'justify-end' : 'justify-between'
        }`}
        style={{ borderColor: 'var(--hairline)' }}
      >
        {!isCurrentMonth && (
          <button
            type="button"
            onClick={goToCurrentMonth}
            className="nb-btn py-1 px-2.5 text-[11.5px]"
          >
            To Date
          </button>
        )}
        <div className="relative shrink-0">
            <button
              type="button"
              onClick={handleShowShadeInfo}
              aria-label="Show completion shade info"
              title="Completion shade info"
              className="nb-btn p-1.5 rounded-full inline-flex items-center justify-center"
            >
              <Info size={14} />
            </button>

            <div
              role="status"
              aria-hidden={!showShadeInfo}
              className={`absolute bottom-full right-0 mb-2 z-20 w-52 p-2.5 rounded-xl border-2 backdrop-blur-md transition-all duration-300 ease-out origin-bottom-right ${
                showShadeInfo
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-95 translate-y-1 pointer-events-none'
              }`}
              style={{
                background:
                  theme === 'dark' ? 'rgba(19, 22, 26, 0.78)' : 'rgba(255, 255, 255, 0.78)',
                borderColor: 'var(--border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <p className="text-[11px] font-bold mb-1.5" style={{ color: 'var(--ink)' }}>
                Completion shade
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {LEGEND_STEPS.map((step) => {
                  const shade = getCompletionShade(step.pct, step.hasTasks, theme);
                  return (
                    <span
                      key={step.label}
                      className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold"
                    >
                      <span
                        className="inline-block w-3 h-3 rounded-sm border shrink-0"
                        style={{
                          background: shade.fill,
                          borderColor: 'var(--border)',
                        }}
                      />
                      <span style={{ color: 'var(--muted)' }}>{step.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
    </section>
  );
};

export default RadialMonthCalendar;
