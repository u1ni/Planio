import { useMemo } from "react";
import type { Entry, Screen } from "../lib/types";
import { formatShortDate, fromISO, monthName } from "../lib/date";
import { useI18n } from "../lib/i18n";

type Props = { selected: Date; rangeEntries: Entry[]; pinned: Entry[]; onSelectMonth: (monthIndex: number) => void; onSelectYear: (year: number) => void; onNavigate: (screen: Screen) => void; };

export function YearView({ selected, rangeEntries, pinned, onSelectMonth, onSelectYear }: Props) {
  const { t, locale } = useI18n();
  const year = selected.getFullYear();
  const counts = useMemo(() => {
    const map: Record<number, { notes: number; pinned: number }> = {};
    for (let m = 0; m < 12; m++) map[m] = { notes: 0, pinned: 0 };
    for (const e of rangeEntries) { const m = fromISO(e.date).getMonth(); map[m].notes += 1; if (e.pinned) map[m].pinned += 1; }
    return map;
  }, [rangeEntries]);
  const yearPinned = useMemo(() => pinned.filter((e) => fromISO(e.date).getFullYear() === year), [pinned, year]);
  const years = [year - 1, year, year + 1];

  return (
    <div className="view-enter">
      <div className="page-header">
        <div className="page-header-main">
          <h1 className="page-title">{t("year.title")}</h1>
          <p className="page-sub">{t("year.subtitle")} <span className="mono">{year}</span></p>
        </div>
        <div className="page-actions">
          {years.map((y) => (<button key={y} type="button" className={y === year ? "primary-btn" : "secondary-btn"} onClick={() => onSelectYear(y)}><span className="mono">{y}</span></button>))}
        </div>
      </div>
      <div className="grid-12">
        <section className="col-span-8">
          <div className="year-grid">
            {Array.from({length:12}, (_, idx) => { const name = monthName(idx, locale);
              const c = counts[idx] || { notes: 0, pinned: 0 };
              return (
                <button key={name} type="button" className={idx === selected.getMonth() ? "year-cell active" : "year-cell"} onClick={() => onSelectMonth(idx)}>
                  <div className="year-name">{name}</div>
                  <div className="year-meta"><span className="mono">{c.notes}</span> {t("year.notes")}</div>
                  <div className={c.pinned > 0 ? "year-meta warn" : "year-meta"}><span className="mono">{c.pinned}</span> {t("year.pinned")}</div>
                </button>
              );
            })}
          </div>
        </section>
        <aside className="col-span-4">
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("year.pinnedYear")}</h2></div>
            {yearPinned.length === 0 ? <div className="empty">{t("year.noPinned")}</div> : (
              <div className="entry-list">{yearPinned.slice(0, 8).map((e) => (<div key={e.id} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12 }}><span style={{ color: "var(--warning)", lineHeight: 1.6 }}>◆</span><span><span className="mono dim">{formatShortDate(e.date)}</span> <span style={{ color: "var(--text-secondary)" }}>· {e.title}</span></span></div>))}</div>
            )}
          </div>
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("year.localBase")}</h2></div>
            <div className="stat-list">
              <div className="stat-row"><span className="stat-label">{t("year.notesCount")}</span><span className="stat-value mono">{rangeEntries.length}</span></div>
              <div className="stat-row"><span className="stat-label">{t("year.attachmentsBacked")}</span><span className="stat-value mono">0</span></div>
              <div className="stat-row"><span className="stat-label">{t("year.ram")}</span><span className="stat-value">{t("year.ramValue")}</span></div>
              <div className="stat-row"><span className="stat-label">{t("year.db")}</span><span className="stat-value ok">{t("year.dbValue")}</span></div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
