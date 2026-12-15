import { useEffect, useMemo, useState } from "react";
import type { Entry, EntryKind } from "../lib/types";
import { formatLongDate, formatShortDate, toISO } from "../lib/date";
import { MiniCalendar } from "../components/MiniCalendar";
import { useI18n } from "../lib/i18n";

type Props = {
  selected: Date; entries: Entry[]; pinned: Entry[];
  onPrev: () => void; onNext: () => void; onSelectDate: (d: Date) => void;
  onAdd: (kind: EntryKind, title: string, pin: boolean) => Promise<void>;
  onToggleDone: (entry: Entry) => Promise<void>;
  onTogglePin: (entry: Entry) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onOpenAssistant: () => void;
};

export function DayView({ selected, entries, pinned, onPrev, onNext, onSelectDate, onAdd, onToggleDone, onTogglePin, onDelete, onOpenAssistant }: Props) {
  const { t, locale } = useI18n();
  const [draft, setDraft] = useState("");
  const [pinNext, setPinNext] = useState(false);
  const [reminderNote, setReminderNote] = useState(false);
  const [attachNote, setAttachNote] = useState(false);
  const [savedPulse, setSavedPulse] = useState(false);

  useEffect(() => { setReminderNote(false); setAttachNote(false); }, [selected]);

  const selectedISO = toISO(selected);
  const featured = useMemo(() => pinned.find((e) => e.date === selectedISO) || pinned[0] || null, [pinned, selectedISO]);
  const pending = entries.filter((e) => !e.done);

  async function save(kind: EntryKind) {
    const text = draft.trim();
    if (!text) return;
    await onAdd(kind, text, pinNext);
    setDraft("");
    setPinNext(false);
    setSavedPulse(true);
    window.setTimeout(() => setSavedPulse(false), 700);
  }

  return (
    <div className="view-enter">
      <div className="page-header">
        <div className="page-header-main">
          <h1 className="page-title">{formatLongDate(selected, locale)}</h1>
          <p className="page-sub">{t("day.subtitle")}</p>
        </div>
        <div className="page-actions">
          <button type="button" className="secondary-btn" onClick={onOpenAssistant}>{t("nav.assistant")}</button>
        </div>
      </div>

      <div className="grid-12">
        <section className="col-span-8">
          <div className="card">
            <div className="card-head">
              <h2 className="card-title">{t("day.pinnedNote")}</h2>
              {featured ? <span className="card-meta mono">{formatShortDate(featured.date)}</span> : null}
            </div>
            {featured ? (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span style={{ color: "var(--warning)", fontSize: 11, fontWeight: 600 }}>◆ {t("day.pinned")}</span>
                </div>
                <div style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.4 }}>{featured.title}</div>
              </div>
            ) : <div className="empty">{t("day.noPinned")}</div>}
          </div>

          <div className="card">
            <div className="card-head">
              <h2 className="card-title">{t("day.blocks")}</h2>
              <span className="card-meta">{entries.length}</span>
            </div>
            {entries.length === 0 ? <div className="empty">{t("day.noBlocks")}</div> : (
              <div className="entry-list">
                {entries.map((entry) => (
                  <div className="entry-row" key={entry.id}>
                    <button type="button" className={entry.done ? "check-box checked" : "check-box"}
                      aria-label={entry.done ? t("day.markPending") : t("day.markDone")} aria-pressed={entry.done}
                      onClick={() => void onToggleDone(entry)}>
                      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                        <path className="check-mark" d="M2.2 6.2 4.8 8.7 9.8 3.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <div className="entry-main">
                      <div className={entry.done ? "entry-title done" : "entry-title"}>{entry.title}</div>
                      <div className="entry-meta">
                        <span>{entry.kind === "task" ? t("day.task") : t("day.note")}</span>
                        <span>·</span>
                        <span className="mono">{formatShortDate(entry.date)}</span>
                        {entry.pinned ? <><span>·</span><span style={{ color: "var(--warning)" }}>{t("day.pinned")}</span></> : null}
                      </div>
                    </div>
                    <div className="entry-actions">
                      <button type="button" className={entry.pinned ? "small-btn warn" : "small-btn"} onClick={() => void onTogglePin(entry)}>{entry.pinned ? t("day.unpinAction") : t("day.pinAction")}</button>
                      <button type="button" className="small-btn danger" onClick={() => void onDelete(entry.id)}>{t("day.delete")}</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-head">
              <h2 className="card-title">{t("day.freeNotes")}</h2>
              <span className={savedPulse ? "card-meta save-pulse" : "card-meta"} style={{ color: "var(--success)" }}>{t("day.autosave")}</span>
            </div>
            <div className="composer">
              <textarea className="textarea" placeholder={t("day.quickPlaceholder")} value={draft} onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void save("note"); } }} />
              {reminderNote ? <div className="notice"><span className="notice-dot">●</span><span>{t("day.reminderNotice")}</span></div> : null}
              {attachNote ? <div className="notice"><span className="notice-dot">●</span><span>{t("day.attachNotice")}</span></div> : null}
              <div className="composer-row">
                <button type="button" className="ghost-btn" onClick={() => setAttachNote((v) => !v)}>{t("day.attach")}</button>
                <button type="button" className="ghost-btn" onClick={() => setReminderNote((v) => !v)}>{t("day.reminder")}</button>
                <button type="button" className={pinNext ? "secondary-btn" : "ghost-btn"} onClick={() => setPinNext((v) => !v)} aria-pressed={pinNext}>{pinNext ? `◆ ${t("day.willPin")}` : t("day.pin")}</button>
                <span className="spacer" />
                <button type="button" className="secondary-btn" onClick={() => void save("task")}>{t("day.addTask")}</button>
                <button type="button" className="primary-btn" onClick={() => void save("note")}>{t("day.saveNote")}</button>
              </div>
              <div className="kbd-hint">{t("day.ctrlEnter")}</div>
            </div>
          </div>
        </section>

        <aside className="col-span-4">
          <MiniCalendar selected={selected} onSelect={onSelectDate} onPrev={onPrev} onNext={onNext} />
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("day.upcoming")}</h2></div>
            {pending.length === 0 ? <div className="empty">{t("day.noUpcoming")}</div> : (
              <div className="entry-list">
                {pending.slice(0, 4).map((entry) => (
                  <div key={entry.id} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span style={{ color: "var(--warning)", fontSize: 10, lineHeight: "1.8" }}>●</span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, color: "var(--text-primary)" }}>{entry.title}</div>
                      <div className="card-meta">{entry.kind === "task" ? t("day.task") : t("day.note")}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("day.attachments")}</h2></div>
            <div className="section-note">{t("day.attachmentsHint")}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
