import type { Entry, Screen } from "../lib/types";
import { formatShortDate, shortTitle } from "../lib/date";
import { useI18n } from "../lib/i18n";

type Props = {
  screen: Screen;
  collapsed: boolean;
  pinned: Entry[];
  onToggleCollapsed: () => void;
  onNavigate: (screen: Screen) => void;
  onNewNote: () => void;
  onSelectPinned: (entry: Entry) => void;
};

export function Sidebar({ screen, collapsed, pinned, onToggleCollapsed, onNavigate, onNewNote, onSelectPinned }: Props) {
  const { t } = useI18n();
  const navItems: Array<{ id: Screen; label: string; badge?: string }> = [
    { id: "day", label: t("nav.day") },
    { id: "week", label: t("nav.week") },
    { id: "month", label: t("nav.month") },
    { id: "year", label: t("nav.year") },
    { id: "files", label: t("nav.files") },
    { id: "assistant", label: t("nav.assistant"), badge: t("nav.optional") },
  ];

  return (
    <aside className={collapsed ? "sidebar collapsed" : "sidebar"} aria-label="Sidebar">
      <div className="sidebar-inner">
        <div className="side-top">
          <div className="brand">{t("app.name")}</div>
          <button type="button" className="icon-btn" onClick={onToggleCollapsed}
            aria-label={collapsed ? t("sidebar.expand") : t("sidebar.collapse")}
            title={collapsed ? t("sidebar.expand") : t("sidebar.collapse")}>
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6 9 12l6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="side-actions">
          <button type="button" className="primary-btn" onClick={onNewNote}>{t("nav.newNote")}</button>
          <button type="button" className="secondary-btn" onClick={() => onNavigate("month")}>{t("nav.search")}</button>
        </div>

        <nav className="nav-group" aria-label={t("nav.navigation")}>
          <div className="nav-label">{t("nav.navigation")}</div>
          {navItems.map((item) => (
            <button key={item.id} type="button" className={screen === item.id ? "nav-item active" : "nav-item"} onClick={() => onNavigate(item.id)}>
              <span>{item.label}</span>
              {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
            </button>
          ))}
        </nav>

        <div className="rule" />

        <div className="nav-group">
          <div className="nav-label">{t("nav.pinned")}</div>
          <div className="pinned-list">
            {pinned.length === 0 ? (
              <div className="side-empty">{t("nav.noPinned")}</div>
            ) : (
              pinned.slice(0, 4).map((entry) => (
                <button key={entry.id} type="button" className="pinned-item" onClick={() => onSelectPinned(entry)} title={entry.title}>
                  <span className="pin-mark" aria-hidden="true">◆</span>
                  <span className="pinned-text"><span className="mono">{formatShortDate(entry.date)}</span> · {shortTitle(entry.title, 26)}</span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="side-footer">
          <div className="local-card">
            <div className="local-row"><span className="status-dot" aria-hidden="true" /><span>{t("nav.localE2ee")}</span></div>
            <div className="local-sub mono">{t("nav.sqliteActive")}</div>
          </div>
          <button type="button" className={screen === "settings" ? "nav-item active" : "nav-item"} onClick={() => onNavigate("settings")}>
            <span>{t("nav.settings")}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
