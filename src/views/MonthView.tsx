import { useMemo, useState } from "react";
import type { Entry, EntryKind } from "../lib/types";
import { daysInMonth, formatShortDate, sameDay, shortTitle, startOfMonth, toISO, monthName, weekdayShort } from "../lib/date";
import { useI18n } from "../lib/i18n";

type Props = { selected: Date; entries: Entry[]; rangeEntries: Entry[]; onPrev: () => void; onNext: () => void; onToday: () => void; onSelectDate: (d: Date) => void; onAdd: (kind: EntryKind, title: string) => Promise<void>; };

export function MonthView({ selected, entries, rangeEntries, onPrev, onNext, onToday, onSelectDate, onAdd }: Props) {
  const { t, locale } = useI18n();
  const [draft, setDraft] = useState("");
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const first = startOfMonth(selected);
  const offset = (first.getDay() + 6) % 7;
  const total = daysInMonth(year, month);
  const today = new Date();
  const cells: Array<Date | null> = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= total; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const pinnedInMonth = useMemo(() => rangeEntries.filter((e) => e.pinned), [rangeEntries]);
  async function addNote() { const v = draft.trim(); if (!v) return; await onAdd("note", v); setDraft(""); }

  return (
    <div className="view-enter">
      <div className="page-header">
        <div className="page-header-main">
          <h1 className="page-title">{t("month.title")}</h1>
          <p className="page-sub" style={{textTransform:"capitalize"}}>{monthName(month, locale)} <span className="mono">{year}</span></p>
        </div>
        <div className="page-actions">
          <button type="button" className="secondary-btn" onClick={onPrev}>{t("week.prev")}</button>
          <button type="button" className="secondary-btn" onClick={onToday}>{t("week.today")}</button>
          <button type="button" className="secondary-btn" onClick={onNext}>{t("week.next")}</button>
        </div>
      </div>
      <div className="grid-12">
        <section className="col-span-8">
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="month-grid" role="grid">
              {weekdayShort(locale).map((d, i) => <div key={i} className="month-dow" role="columnheader">{d}</div>)}
              {cells.map((d, i) => {
                if (!d) return <div key={`e-${i}`} className="month-cell outside" aria-hidden="true" />;
                const iso = toISO(d); const items = rangeEntries.filter((e) => e.date === iso);
                const isSelected = sameDay(d, selected); const isToday = sameDay(d, today); const hasPinned = items.some((e) => e.pinned);
                return (
                  <button key={iso} type="button" className={isSelected ? "month-cell selected" : "month-cell"} onClick={() => onSelectDate(d)} aria-pressed={isSelected}>
                    <div className="month-cell-top">
                      <span className={isToday ? "month-day today" : "month-day"}>{d.getDate()}</span>
                      {hasPinned ? <span className="month-pin">◆</span> : null}
                    </div>
                    {items.slice(0, 2).map((e) => (<div key={e.id} className={e.pinned ? "month-chip pinned" : "month-chip"}>{shortTitle(e.title, 22)}</div>))}
                    {items.length > 2 ? <div className="month-more">+{items.length - 2} {t("common.more")}</div> : null}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
        <aside className="col-span-4">
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("month.day")} {selected.getDate()}</h2><span className="card-meta mono">{formatShortDate(toISO(selected))}</span></div>
            {entries.length === 0 ? <div className="empty">{t("month.noNotes")}</div> : (
              <div className="entry-list">{entries.map((e) => (<div key={e.id} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12 }}><span style={{ color: e.pinned ? "var(--warning)" : "var(--text-muted)", lineHeight: 1.6 }}>{e.pinned ? "◆" : "●"}</span><span style={{ color: "var(--text-secondary)" }}>{e.title}</span></div>))}</div>
            )}
          </div>
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("month.quickNote")}</h2></div>
            <div className="settings-stack">
              <input className="input" placeholder={t("month.quickPlaceholder")} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void addNote(); }} />
              <button type="button" className="primary-btn" onClick={() => void addNote()}>{t("month.add")}</button>
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("month.milestones")}</h2></div>
            {pinnedInMonth.length === 0 ? <div className="empty">{t("month.noMilestones")}</div> : (
              <div className="entry-list">{pinnedInMonth.slice(0, 6).map((e) => (<div key={e.id} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12 }}><span style={{ color: "var(--warning)", lineHeight: 1.6 }}>◆</span><span><span className="mono dim">{formatShortDate(e.date)}</span> <span style={{ color: "var(--text-secondary)" }}>· {e.title}</span></span></div>))}</div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
