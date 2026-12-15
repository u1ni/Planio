import { useMemo, useState } from "react";
import type { Entry } from "../lib/types";
import { addDays, formatShortDate, pad, startOfWeek, toISO, monthName, weekdayLongMondayFirst } from "../lib/date";
import { useI18n } from "../lib/i18n";

type Props = { selected: Date; rangeEntries: Entry[]; pinned: Entry[]; onPrev: () => void; onNext: () => void; onToday: () => void; onSelectDay: (d: Date) => void; onQuickAdd: (title: string) => Promise<void>; };

export function WeekView({ selected, rangeEntries, pinned, onPrev, onNext, onToday, onSelectDay, onQuickAdd }: Props) {
  const { t, locale } = useI18n();
  const dayNames = weekdayLongMondayFirst(locale);
  const [draft, setDraft] = useState("");
  const start = startOfWeek(selected);
  const end = addDays(start, 6);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const weekPinned = useMemo(() => { const s = toISO(start); const e = toISO(end); return pinned.filter((p) => p.date >= s && p.date <= e); }, [pinned, start, end]);
  async function add() { const v = draft.trim(); if (!v) return; await onQuickAdd(v); setDraft(""); }

  return (
    <div className="view-enter">
      <div className="page-header">
        <div className="page-header-main">
          <h1 className="page-title">{t("week.title")}</h1>
          <p className="page-sub"><span className="mono">{pad(start.getDate())}</span> – <span className="mono">{pad(end.getDate())}</span> {monthName(end.getMonth(), locale).toLowerCase()} <span className="mono">{end.getFullYear()}</span></p>
        </div>
        <div className="page-actions">
          <button type="button" className="secondary-btn" onClick={onPrev}>{t("week.prev")}</button>
          <button type="button" className="secondary-btn" onClick={onToday}>{t("week.today")}</button>
          <button type="button" className="secondary-btn" onClick={onNext}>{t("week.next")}</button>
        </div>
      </div>
      <div className="grid-12">
        <section className="col-span-8">
          <div className="week-list">
            {days.map((d, idx) => {
              const iso = toISO(d); const items = rangeEntries.filter((e) => e.date === iso); const selectedDay = iso === toISO(selected);
              return (
                <button key={iso} type="button" className={selectedDay ? "week-day-row selected" : "week-day-row"} onClick={() => onSelectDay(d)}>
                  <div className="week-day-head"><span className="week-day-name" style={{textTransform:"capitalize"}}>{dayNames[idx]}</span><span className="week-day-date mono">{formatShortDate(iso)}</span></div>
                  {items.length === 0 ? <div className="dim" style={{ fontSize: 12 }}>{t("week.free")}</div> : (
                    <div className="week-items">
                      {items.slice(0, 4).map((e) => (<div key={e.id} className="week-item"><span className={e.pinned ? "dot pinned" : "dot"}>{e.pinned ? "◆" : "●"}</span><span>{e.title}</span></div>))}
                      {items.length > 4 ? <div className="dim" style={{ fontSize: 11 }}>+{items.length - 4} {t("common.more")}</div> : null}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
        <aside className="col-span-4">
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("week.pinnedWeek")}</h2></div>
            {weekPinned.length === 0 ? <div className="empty">{t("week.noPinned")}</div> : (
              <div className="entry-list">{weekPinned.slice(0, 8).map((e) => (<div key={e.id} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12 }}><span style={{ color: "var(--warning)", lineHeight: 1.6 }}>◆</span><span><span className="mono dim">{formatShortDate(e.date)}</span> <span style={{ color: "var(--text-secondary)" }}>· {e.title}</span></span></div>))}</div>
            )}
          </div>
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("week.noTime")}</h2></div>
            <div className="settings-stack">
              <input className="input" placeholder={t("week.quickPlaceholder")} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void add(); }} />
              <button type="button" className="primary-btn" onClick={() => void add()}>{t("week.add")}</button>
              <div className="section-note">{t("week.savedAsTask")}</div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
