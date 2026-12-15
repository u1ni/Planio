import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import type { Entry, Screen } from "../lib/types";
import { formatShortDate, shortTitle } from "../lib/date";
import { useI18n } from "../lib/i18n";
import { searchEntries } from "../lib/api";

type Props = {
  screen: Screen; collapsed: boolean; pinned: Entry[];
  onToggleCollapsed: () => void; onNavigate: (screen: Screen) => void;
  onNewNote: () => void; onSelectPinned: (entry: Entry) => void;
};

const I = {
  day: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2.5"/></svg>,
  week: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>,
  month: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/></svg>,
  year: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18M10 10v12"/></svg>,
  files: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 13h6M9 17h4"/></svg>,
  assistant: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z"/><path d="M18.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z"/></svg>,
  settings: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 1-2.1-.23l-.13-.13a2 2 0 0 0-2.83 0l-.31.31a2 2 0 0 0 0 2.83l.13.13a2 2 0 0 1 .23 2.1l-.09.15a2 2 0 0 1-1.74 1H2a2 2 0 0 0-2 2v.44a2 2 0 0 0 2 2h.18a2 2 0 0 1 1.74 1l.09.15a2 2 0 0 1-.23 2.1l-.13.13a2 2 0 0 0 0 2.83l.31.31a2 2 0 0 0 2.83 0l.13-.13a2 2 0 0 1 2.1-.23l.15.09a2 2 0 0 1 1 1.74V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 1 2.1.23l.13.13a2 2 0 0 0 2.83 0l.31-.31a2 2 0 0 0 0-2.83l-.13-.13a2 2 0 0 1-.23-2.1l.09-.15a2 2 0 0 1 1.74-1H22a2 2 0 0 0 2-2v-.44a2 2 0 0 0-2-2h-.18a2 2 0 0 1-1.74-1l-.09-.15a2 2 0 0 1 .23-2.1l.13-.13a2 2 0 0 0 0-2.83l-.31-.31a2 2 0 0 0-2.83 0l-.13.13a2 2 0 0 1-2.1.23l-.15-.09a2 2 0 0 1-1-1.74V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>,
  plus: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>,
  search: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>,
  collapse: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6 9 12l6 6"/></svg>,
  expand: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>,
};

export function Sidebar({ screen, collapsed, pinned, onToggleCollapsed, onNavigate, onNewNote, onSelectPinned }: Props) {
  const { t } = useI18n();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Entry[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!searchOpen) { setQuery(""); setResults([]); return; }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const q = query.trim();
    if (!q) { setResults([]); return; }
    let cancelled = false;
    setSearching(true);
    const handle = window.setTimeout(async () => {
      try {
        const r = await searchEntries(q);
        if (!cancelled) setResults(r);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 180);
    return () => { cancelled = true; window.clearTimeout(handle); };
  }, [query, searchOpen]);

  const navItems: Array<{ id: Screen; label: string; icon: () => ReactElement; badge?: string }> = [
    { id: "day", label: t("nav.day"), icon: I.day },
    { id: "week", label: t("nav.week"), icon: I.week },
    { id: "month", label: t("nav.month"), icon: I.month },
    { id: "year", label: t("nav.year"), icon: I.year },
    { id: "files", label: t("nav.files"), icon: I.files },
    { id: "assistant", label: t("nav.assistant"), icon: I.assistant, badge: t("nav.optional") },
  ];

  function openSearch() {
    if (collapsed) onToggleCollapsed();
    setSearchOpen((v) => !v);
  }

  return (
    <aside className={collapsed ? "sidebar collapsed" : "sidebar"} aria-label="Sidebar">
      <div className="sidebar-inner">
        <div className="side-top">
          {!collapsed ? <div className="brand brand-text">{t("app.name")}</div> : null}
          <button type="button" className="icon-btn" onClick={onToggleCollapsed}
            aria-label={collapsed ? t("sidebar.expand") : t("sidebar.collapse")} title={collapsed ? t("sidebar.expand") : t("sidebar.collapse")}>
            {collapsed ? <I.expand /> : <I.collapse />}
          </button>
        </div>

        <div className="side-actions">
          <button type="button" className="primary-btn" onClick={onNewNote} title={t("nav.newNote")} aria-label={t("nav.newNote")}>
            <I.plus /> <span className="btn-label">{t("nav.newNote")}</span>
          </button>
          <button type="button" className="secondary-btn" onClick={openSearch} title={t("nav.search")} aria-label={t("nav.search")} aria-pressed={searchOpen}>
            <I.search /> <span className="btn-label">{t("nav.search")}</span>
          </button>
        </div>

        {searchOpen && !collapsed ? (
          <div className="search-panel">
            <input
              className="input search-input"
              placeholder={t("search.placeholder")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            {query.trim() ? (
              <div className="search-results">
                {searching ? <div className="side-empty">{t("search.searching")}</div> : null}
                {!searching && results.length === 0 ? <div className="side-empty">{t("search.empty")}</div> : null}
                {!searching && results.map((entry) => (
                  <button key={entry.id} type="button" className="pinned-item" onClick={() => { onSelectPinned(entry); setSearchOpen(false); }} title={entry.title}>
                    <span className="pin-mark" aria-hidden="true" style={{ color: "var(--text-muted)" }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
                    </span>
                    <span className="pinned-text"><span className="mono">{formatShortDate(entry.date)}</span> · {shortTitle(entry.title, 24)}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <nav className="nav-group" aria-label={t("nav.navigation")}>
          <div className="nav-label">{t("nav.navigation")}</div>
          {navItems.map((item) => (
            <button key={item.id} type="button" className={screen === item.id ? "nav-item active" : "nav-item"} onClick={() => onNavigate(item.id)} title={item.label} aria-label={item.label}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                <item.icon />
                <span className="nav-text">{item.label}</span>
              </span>
              {!collapsed && item.badge ? <span className="nav-badge">{item.badge}</span> : null}
            </button>
          ))}
        </nav>

        <div className="rule" />

        {!collapsed ? (
          <div className="nav-group">
            <div className="nav-label">{t("nav.pinned")}</div>
            <div className="pinned-list">
              {pinned.length === 0 ? (
                <div className="side-empty">{t("nav.noPinned")}</div>
              ) : (
                pinned.slice(0, 4).map((entry) => (
                  <button key={entry.id} type="button" className="pinned-item" onClick={() => onSelectPinned(entry)} title={entry.title}>
                    <span className="pin-mark" aria-hidden="true" style={{ color: "var(--warning)" }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6 6.6.6-5 4.3 1.5 6.5L12 16l-6 3.4 1.5-6.5-5-4.3L9.1 8z"/></svg>
                    </span>
                    <span className="pinned-text"><span className="mono">{formatShortDate(entry.date)}</span> · {shortTitle(entry.title, 26)}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        ) : null}

        <div className="side-footer">
          <div className="local-card" title={t("nav.localE2ee")}>
            <div className="local-row"><span className="status-dot" aria-hidden="true" /><span>{t("nav.localE2ee")}</span></div>
            <div className="local-sub mono">{t("nav.sqliteActive")}</div>
          </div>
          <button type="button" className={screen === "settings" ? "nav-item active" : "nav-item"} onClick={() => onNavigate("settings")} title={t("nav.settings")} aria-label={t("nav.settings")}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}><I.settings /><span className="nav-text">{t("nav.settings")}</span></span>
          </button>
        </div>
      </div>
    </aside>
  );
}
