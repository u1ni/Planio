import { DOW_SHORT, startOfMonth, daysInMonth, sameDay, monthName, weekdayNarrow } from "../lib/date";
import { useI18n } from "../lib/i18n";

type Props = { selected: Date; onSelect: (d: Date) => void; onPrev: () => void; onNext: () => void; };

export function MiniCalendar({ selected, onSelect, onPrev, onNext }: Props) {
  const { t, locale } = useI18n();
  const dow = weekdayNarrow(locale);
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const first = startOfMonth(selected);
  const offset = (first.getDay() + 6) % 7;
  const total = daysInMonth(year, month);
  const today = new Date();
  const cells: Array<Date | null> = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let day = 1; day <= total; day++) cells.push(new Date(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="card">
      <div className="cal-head">
        <button type="button" className="icon-btn" onClick={onPrev} aria-label={t("week.prev")}>
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6 9 12l6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <div className="cal-title" style={{textTransform:"capitalize"}}>{monthName(month, locale)} <span className="mono">{year}</span></div>
        <button type="button" className="icon-btn" onClick={onNext} aria-label={t("week.next")}>
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      </div>
      <div className="cal-grid" role="grid">
        {dow.map((d, i) => (<div key={i} className="cal-dow" role="columnheader">{d}</div>))}
        {cells.map((d, i) => {
          if (!d) return <div key={`e-${i}`} className="cal-cell muted" aria-hidden="true" />;
          const isSelected = sameDay(d, selected);
          const isToday = sameDay(d, today);
          const cls = ["cal-cell", isSelected ? "selected" : "", !isSelected && isToday ? "today" : ""].filter(Boolean).join(" ");
          return (
            <button key={d.toISOString()} type="button" className={cls} onClick={() => onSelect(d)} aria-pressed={isSelected}>
              <span className="mono">{d.getDate()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
