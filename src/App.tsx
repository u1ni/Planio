import { useEffect, useState } from "react";
import { Titlebar } from "./components/Titlebar";
import { Sidebar } from "./components/Sidebar";
import { DayView } from "./views/DayView";
import { WeekView } from "./views/WeekView";
import { MonthView } from "./views/MonthView";
import { YearView } from "./views/YearView";
import { FilesView } from "./views/FilesView";
import { AiAssistantView } from "./views/AiAssistantView";
import { SettingsView } from "./views/SettingsView";
import * as api from "./lib/api";
import type { Entry, EntryKind, Screen } from "./lib/types";
import { addDays, fromISO, startOfWeek, startOfMonth, endOfMonth, toISO } from "./lib/date";

function rangeFor(screen: Screen, d: Date): [Date, Date] {
  if (screen === "week") {
    const s = startOfWeek(d);
    return [s, addDays(s, 6)];
  }
  if (screen === "month") return [startOfMonth(d), endOfMonth(d)];
  if (screen === "year") return [new Date(d.getFullYear(), 0, 1), new Date(d.getFullYear(), 11, 31)];
  return [d, d];
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("day");
  const [selected, setSelected] = useState<Date>(new Date());
  const [entries, setEntries] = useState<Entry[]>([]);
  const [pinned, setPinned] = useState<Entry[]>([]);
  const [rangeEntries, setRangeEntries] = useState<Entry[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Settings (local UI state; persistence can be wired to Rust settings commands later)
  const [twilio, setTwilio] = useState("");
  const [smtp, setSmtp] = useState("");
  const [reminderOffset, setReminderOffset] = useState("30 minutos antes");
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiProvider, setAiProvider] = useState("Sin configurar");
  const [aiKey, setAiKey] = useState("");
  const [saved, setSaved] = useState(false);

  const selectedISO = toISO(selected);

  async function refresh(date = selected, scr = screen) {
    try {
      const [dayEntries, pinnedEntries] = await Promise.all([
        api.listEntries(toISO(date)),
        api.listPinned(),
      ]);
      const [from, to] = rangeFor(scr, date);
      const range = await api.listRange(toISO(from), toISO(to));
      setEntries(dayEntries);
      setPinned(pinnedEntries);
      setRangeEntries(range);
      setError(null);
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    void refresh(selected, screen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, selectedISO]);

  function navigate(next: Screen) {
    setScreen(next);
  }

  async function addEntry(kind: EntryKind, title: string, pin = false) {
    const trimmed = title.trim();
    if (!trimmed) return;
    await api.addEntry({ date: toISO(selected), title: trimmed, kind });
    if (pin) {
      // Best-effort: pin the newest matching entry after refresh.
      const [dayEntries] = await Promise.all([api.listEntries(toISO(selected))]);
      const match = dayEntries.find((e) => e.title === trimmed && e.kind === kind && !e.pinned);
      if (match) await api.togglePin(match.id, true);
    }
    await refresh(selected, screen);
  }

  async function addEntryForDate(kind: EntryKind, title: string, date: Date) {
    const trimmed = title.trim();
    if (!trimmed) return;
    await api.addEntry({ date: toISO(date), title: trimmed, kind });
    await refresh(selected, screen);
  }

  async function onToggleDone(entry: Entry) {
    await api.toggleDone(entry.id, !entry.done);
    await refresh(selected, screen);
  }
  async function onTogglePin(entry: Entry) {
    await api.togglePin(entry.id, !entry.pinned);
    await refresh(selected, screen);
  }
  async function onDelete(id: number) {
    await api.deleteEntry(id);
    await refresh(selected, screen);
  }

  function goPrev() {
    if (screen === "day") setSelected(addDays(selected, -1));
    else if (screen === "week") setSelected(addDays(selected, -7));
    else if (screen === "month") setSelected(new Date(selected.getFullYear(), selected.getMonth() - 1, 1));
    else if (screen === "year") setSelected(new Date(selected.getFullYear() - 1, selected.getMonth(), 1));
  }
  function goNext() {
    if (screen === "day") setSelected(addDays(selected, 1));
    else if (screen === "week") setSelected(addDays(selected, 7));
    else if (screen === "month") setSelected(new Date(selected.getFullYear(), selected.getMonth() + 1, 1));
    else if (screen === "year") setSelected(new Date(selected.getFullYear() + 1, selected.getMonth(), 1));
  }
  function goToday() {
    setSelected(new Date());
  }

  function handleSelectPinned(entry: Entry) {
    setSelected(fromISO(entry.date));
    setScreen("day");
  }

  function handleNewNote() {
    setScreen("day");
  }

  function handleSaveSettings() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  }

  return (
    <div className="app-root">
      <Titlebar screen={screen} sidebarCollapsed={sidebarCollapsed} onToggleSidebar={() => setSidebarCollapsed((v) => !v)} />
      <div className="shell">
        <Sidebar
          screen={screen}
          collapsed={sidebarCollapsed}
          pinned={pinned}
          onToggleCollapsed={() => setSidebarCollapsed((v) => !v)}
          onNavigate={navigate}
          onNewNote={handleNewNote}
          onSelectPinned={handleSelectPinned}
        />

        <main className="main">
          <div className="main-inner" key={screen}>
            {error ? (
              <div className="notice error" style={{ marginBottom: 16 }}>
                <span className="notice-dot">●</span>
                <span>{error}</span>
              </div>
            ) : null}

            {screen === "day" && (
              <DayView
                selected={selected}
                entries={entries}
                pinned={pinned}
                onPrev={goPrev}
                onNext={goNext}
                onSelectDate={setSelected}
                onAdd={(kind, title, pin) => addEntry(kind, title, pin)}
                onToggleDone={onToggleDone}
                onTogglePin={onTogglePin}
                onDelete={onDelete}
                onOpenAssistant={() => setScreen("assistant")}
              />
            )}

            {screen === "week" && (
              <WeekView
                selected={selected}
                rangeEntries={rangeEntries}
                pinned={pinned}
                onPrev={goPrev}
                onNext={goNext}
                onToday={goToday}
                onSelectDay={(d) => { setSelected(d); setScreen("day"); }}
                onQuickAdd={(title) => addEntryForDate("task", title, selected)}
              />
            )}

            {screen === "month" && (
              <MonthView
                selected={selected}
                entries={entries}
                rangeEntries={rangeEntries}
                onPrev={goPrev}
                onNext={goNext}
                onToday={goToday}
                onSelectDate={setSelected}
                onAdd={(kind, title) => addEntry(kind, title, false)}
              />
            )}

            {screen === "year" && (
              <YearView
                selected={selected}
                rangeEntries={rangeEntries}
                pinned={pinned}
                onSelectMonth={(monthIndex) => { setSelected(new Date(selected.getFullYear(), monthIndex, 1)); setScreen("month"); }}
                onSelectYear={(year) => setSelected(new Date(year, selected.getMonth(), 1))}
                onNavigate={navigate}
              />
            )}

            {screen === "files" && (
              <FilesView
                onGoToDay={(iso) => { setSelected(fromISO(iso)); setScreen("day"); }}
              />
            )}

            {screen === "assistant" && (
              <AiAssistantView aiEnabled={aiEnabled} hasApiKey={aiKey.trim().length > 0} />
            )}

            {screen === "settings" && (
              <SettingsView
                twilio={twilio}
                setTwilio={setTwilio}
                smtp={smtp}
                setSmtp={setSmtp}
                reminderOffset={reminderOffset}
                setReminderOffset={setReminderOffset}
                aiEnabled={aiEnabled}
                setAiEnabled={setAiEnabled}
                aiProvider={aiProvider}
                setAiProvider={setAiProvider}
                aiKey={aiKey}
                setAiKey={setAiKey}
                onSave={handleSaveSettings}
                saved={saved}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
