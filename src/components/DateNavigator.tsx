import { useEffect, useRef, useState } from "react";

function formatDisplayDate(date: string): string {
  const [year, month, day] = date.split("-");
  return `${month}-${day}-${year}`;
}

function monthOf(date: string): string { return date.slice(0, 7); }
function shiftMonth(month: string, offset: number): string {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7);
}

type DateNavigatorProps = {
  availableDates: string[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
};

export function DateNavigator({ availableDates, selectedDate, onSelectDate }: DateNavigatorProps) {
  const dates = [...new Set(availableDates)].sort();
  const index = dates.indexOf(selectedDate);
  const resolvedIndex = index >= 0 ? index : dates.length - 1;
  const resolvedDate = dates[resolvedIndex] ?? selectedDate;
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => monthOf(resolvedDate));
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const available = new Set(dates);
  const [year, monthNumber] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, monthNumber - 1, 1));
  const count = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const firstMonth = monthOf(dates[0] ?? resolvedDate);
  const lastMonth = monthOf(dates[dates.length - 1] ?? resolvedDate);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function select(date: string) {
    if (!available.has(date)) return;
    onSelectDate(date);
    setOpen(false);
  }

  return (
    <div ref={root} className="date-nav" aria-label="Available game dates">
      <button type="button" className="date-nav__arrow" disabled={resolvedIndex <= 0}
        onClick={() => select(dates[resolvedIndex - 1])} aria-label="Show earlier available game date">‹</button>
      <button ref={trigger} type="button" className="date-nav__value date-nav__trigger"
        aria-expanded={open} aria-label={`Choose game date, ${formatDisplayDate(resolvedDate)}`}
        onClick={() => { setMonth(monthOf(resolvedDate)); setOpen(!open); }}>
        {formatDisplayDate(resolvedDate)}
      </button>
      <button type="button" className="date-nav__arrow" disabled={resolvedIndex < 0 || resolvedIndex >= dates.length - 1}
        onClick={() => select(dates[resolvedIndex + 1])} aria-label="Show later available game date">›</button>
      {open && <div className="date-nav__calendar" role="group" aria-label="Game calendar">
        <div className="date-nav__month">
          <button type="button" className="date-nav__arrow" disabled={month <= firstMonth} onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Previous month">‹</button>
          <strong aria-live="polite">{first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</strong>
          <button type="button" className="date-nav__arrow" disabled={month >= lastMonth} onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Next month">›</button>
        </div>
        <div className="date-nav__grid">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(day => <span key={day} className="date-nav__weekday">{day}</span>)}
          {Array.from({ length: first.getUTCDay() }, (_, i) => <span key={`blank-${i}`} />)}
          {Array.from({ length: count }, (_, i) => {
            const date = `${month}-${String(i + 1).padStart(2, "0")}`;
            return <button key={date} type="button" className="date-nav__day" disabled={!available.has(date)}
              aria-label={date} aria-pressed={date === resolvedDate} onClick={() => { select(date); trigger.current?.focus(); }}>{i + 1}</button>;
          })}
        </div>
        <div className="date-nav__hint">Only published game dates are selectable.</div>
      </div>}
    </div>
  );
}
