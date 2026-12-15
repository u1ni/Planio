import { getCurrentWindow } from "@tauri-apps/api/window";
import type { Screen } from "../lib/types";
import { useI18n } from "../lib/i18n";

export function Titlebar({ screen }: { screen: Screen }) {
  const appWindow = getCurrentWindow();
  const { t } = useI18n();
  const crumbs: Record<Screen, string> = {
    day: t("crumb.day"),
    week: t("crumb.week"),
    month: t("crumb.month"),
    year: t("crumb.year"),
    files: t("crumb.files"),
    assistant: t("crumb.assistant"),
    settings: t("crumb.settings"),
  };

  async function minimize() { await appWindow.minimize(); }
  async function toggleMaximize() { await appWindow.toggleMaximize(); }
  async function close() { await appWindow.close(); }
  async function startDrag(e: React.MouseEvent) {
    if (e.button === 0) { try { await appWindow.startDragging(); } catch { /* no-op */ } }
  }

  return (
    <header className="titlebar" onMouseDown={startDrag}>
      <div className="titlebar-left" data-tauri-drag-region>
        <span className="titlebar-brand" data-tauri-drag-region>{t("app.name")}</span>
        <span className="titlebar-sep" data-tauri-drag-region>/</span>
        <span className="titlebar-crumb" data-tauri-drag-region>{crumbs[screen]}</span>
      </div>
      <div className="window-controls" onMouseDown={(e) => e.stopPropagation()}>
        <button className="win-btn" type="button" aria-label={t("titlebar.minimize")} title={t("titlebar.minimize")} onClick={minimize}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M0 5h10" stroke="currentColor" strokeWidth="1" /></svg>
        </button>
        <button className="win-btn" type="button" aria-label={t("titlebar.maximize")} title={t("titlebar.maximize")} onClick={toggleMaximize}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><rect x="0.5" y="0.5" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1" /></svg>
        </button>
        <button className="win-btn win-btn-close" type="button" aria-label={t("titlebar.close")} title={t("titlebar.close")} onClick={close}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1 1 9" stroke="currentColor" strokeWidth="1" /></svg>
        </button>
      </div>
    </header>
  );
}
