import { useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";

type LocalFile = { name: string; typeKey: "files.doc" | "files.img" | "files.vid"; size: string; linkedDay: string; hash: string; };
const FILES: LocalFile[] = [
  { name: "propuesta.pdf", typeKey: "files.doc", size: "1.2 MB", linkedDay: "2026-12-14", hash: "8f3a1c9d7b2e4a10f6c8d1e2a3b4c5d6" },
  { name: "captura-reunion.png", typeKey: "files.img", size: "340 KB", linkedDay: "2026-12-14", hash: "2b7d9e1a4c6f8a0b3d5e7f9012345678" },
  { name: "demo-planio.mp4", typeKey: "files.vid", size: "24 MB", linkedDay: "2026-12-13", hash: "c0ffee12aabb34cc56dd78ee90ff1122" },
];
const FILTERS = ["files.all", "files.docs", "files.images", "files.videos"] as const;
type Filter = (typeof FILTERS)[number];

export function FilesView({ onGoToDay }: { onGoToDay: (isoDate: string) => void }) {
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>("files.all");
  const [selectedName, setSelectedName] = useState(FILES[0].name);
  const [notice, setNotice] = useState<string | null>(null);
  const visible = useMemo(() => {
    if (filter === "files.all") return FILES;
    const map: Record<Filter, LocalFile["typeKey"] | null> = { "files.all": null, "files.docs": "files.doc", "files.images": "files.img", "files.videos": "files.vid" };
    return FILES.filter((f) => f.typeKey === map[filter]);
  }, [filter]);
  const selected = visible.find((f) => f.name === selectedName) || visible[0] || FILES[0];

  return (
    <div className="view-enter">
      <div className="page-header">
        <div className="page-header-main"><h1 className="page-title">{t("files.title")}</h1><p className="page-sub">{t("files.subtitle")}</p></div>
      </div>
      <div className="grid-12">
        <section className="col-span-8">
          <div className="filter-row">
            {FILTERS.map((f) => (<button key={f} type="button" className={filter === f ? "filter-chip active" : "filter-chip"} onClick={() => { setFilter(f); setNotice(null); }}>{t(f)}</button>))}
          </div>
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("files.library")}</h2><span className="card-meta"><span className="mono">{visible.length}</span> {t("files.items")}</span></div>
            <div className="file-list">
              {visible.map((file) => (
                <button key={file.name} type="button" className={selected.name === file.name ? "file-row active" : "file-row"} onClick={() => { setSelectedName(file.name); setNotice(null); }}>
                  <div className="file-main"><div className="file-name">{file.name}</div><div className="file-meta">{t(file.typeKey)} · <span className="mono">{file.size}</span></div></div>
                  <span className="file-badge">{t("files.safeCopy")}</span>
                </button>
              ))}
              {visible.length === 0 ? <div className="empty">{t("files.none")}</div> : null}
            </div>
          </div>
          {notice ? <div className="notice"><span className="notice-dot">●</span><span>{notice}</span></div> : null}
        </section>
        <aside className="col-span-4">
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("files.inspector")}</h2></div>
            <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 14, wordBreak: "break-word" }}>{selected.name}</div>
            <div className="stat-list">
              <div className="stat-row"><span className="stat-label">{t("files.status")}</span><span className="stat-value ok">{t("files.safeCopy")}</span></div>
              <div className="stat-row"><span className="stat-label">{t("files.type")}</span><span className="stat-value">{t(selected.typeKey)}</span></div>
              <div className="stat-row"><span className="stat-label">{t("files.size")}</span><span className="stat-value mono">{selected.size}</span></div>
              <div className="stat-row"><span className="stat-label">{t("files.linkedDay")}</span><span className="stat-value mono">{selected.linkedDay}</span></div>
              <div className="stat-row"><span className="stat-label">SHA-256</span><span className="stat-value mono" title={selected.hash}>{selected.hash.slice(0, 8)}…{selected.hash.slice(-8)}</span></div>
            </div>
            <div className="composer-row" style={{ marginTop: 14 }}>
              <button type="button" className="primary-btn" onClick={() => setNotice(`"${selected.name}" ${t("files.openNotice")}`)}>{t("files.openCopy")}</button>
              <button type="button" className="secondary-btn" onClick={() => onGoToDay(selected.linkedDay)}>{t("files.goToDay")}</button>
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("files.storage")}</h2></div>
            <div className="stat-list">
              <div className="stat-row"><span className="stat-label">{t("files.backedUp")}</span><span className="stat-value mono">{FILES.length}</span></div>
              <div className="stat-row"><span className="stat-label">{t("files.location")}</span><span className="stat-value mono">%LOCALAPPDATA%\Planio</span></div>
              <div className="stat-row"><span className="stat-label">{t("files.policy")}</span><span className="stat-value">{t("files.policyValue")}</span></div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
