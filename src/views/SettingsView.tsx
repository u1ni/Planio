import { useState } from "react";
import { useI18n } from "../lib/i18n";

type Props = {
  twilio: string; setTwilio: (v: string) => void;
  smtp: string; setSmtp: (v: string) => void;
  reminderOffset: string; setReminderOffset: (v: string) => void;
  aiEnabled: boolean; setAiEnabled: (v: boolean) => void;
  aiProvider: string; setAiProvider: (v: string) => void;
  aiKey: string; setAiKey: (v: string) => void;
  onSave: () => void; saved: boolean;
};

export function SettingsView(props: Props) {
  const { t, override, setOverride } = useI18n();
  const [testNotice, setTestNotice] = useState<string | null>(null);

  function testNotification() {
    props.onSave();
    setTestNotice(t("settings.testNotice"));
  }

  return (
    <div className="view-enter">
      <div className="page-header">
        <div className="page-header-main">
          <h1 className="page-title">{t("settings.title")}</h1>
          <p className="page-sub">{t("settings.subtitle")}</p>
        </div>
      </div>

      <div className="grid-12">
        <section className="col-span-8">
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("settings.language")}</h2></div>
            <div className="settings-stack">
              <div className="field">
                <label className="field-label" htmlFor="lang">{t("settings.language")}</label>
                <select id="lang" className="select input" value={override} onChange={(e) => setOverride(e.target.value as "system" | "en" | "es")}>
                  <option value="system">{t("settings.lang.system")}</option>
                  <option value="en">{t("settings.lang.en")}</option>
                  <option value="es">{t("settings.lang.es")}</option>
                </select>
                <div className="field-hint">{t("settings.languageHint")}</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("settings.reminders")}</h2></div>
            <div className="settings-stack">
              <div className="field">
                <label className="field-label" htmlFor="twilio">{t("settings.twilio")}</label>
                <input id="twilio" className="input" value={props.twilio} onChange={(e) => props.setTwilio(e.target.value)} placeholder="+34 600 000 000" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="smtp">{t("settings.smtp")}</label>
                <input id="smtp" className="input" value={props.smtp} onChange={(e) => props.setSmtp(e.target.value)} placeholder="name@example.com" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="offset">{t("settings.lead")}</label>
                <select id="offset" className="select input" value={props.reminderOffset} onChange={(e) => props.setReminderOffset(e.target.value)}>
                  <option>{t("settings.min5")}</option>
                  <option>{t("settings.min15")}</option>
                  <option>{t("settings.min30")}</option>
                  <option>{t("settings.hour1")}</option>
                  <option>{t("settings.day1")}</option>
                </select>
              </div>
              <div className="section-note">{t("settings.remindersHint")}</div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("settings.ai")}</h2></div>
            <div className="settings-stack">
              <label className="check-row">
                <input type="checkbox" checked={props.aiEnabled} onChange={(e) => props.setAiEnabled(e.target.checked)} />
                <span>{t("settings.aiEnable")}</span>
              </label>
              <div className="field">
                <label className="field-label" htmlFor="provider">{t("settings.provider")}</label>
                <select id="provider" className="select input" value={props.aiProvider} onChange={(e) => props.setAiProvider(e.target.value)}>
                  <option value="OpenAI">OpenAI</option><option value="Anthropic">Anthropic</option><option value="Local">Local</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="apikey">{t("settings.apiKey")}</label>
                <input id="apikey" className="input" type="password" value={props.aiKey} onChange={(e) => props.setAiKey(e.target.value)} placeholder="sk-..." autoComplete="off" />
                <div className="field-hint">{t("settings.apiHint")}</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("settings.localBase")}</h2></div>
            <div className="settings-stack">
              <div className="stat-list">
                <div className="stat-row"><span className="stat-label">{t("settings.db")}</span><span className="stat-value">{t("settings.dbValue")}</span></div>
                <div className="stat-row"><span className="stat-label">{t("settings.encryption")}</span><span className="stat-value">{t("settings.encryptionValue")}</span></div>
                <div className="stat-row"><span className="stat-label">{t("settings.storage")}</span><span className="stat-value mono">%LOCALAPPDATA%\Planio</span></div>
                <div className="stat-row"><span className="stat-label">{t("settings.mode")}</span><span className="stat-value">{t("settings.modeValue")}</span></div>
              </div>
              <div><button type="button" className="primary-btn" onClick={props.onSave}>{props.saved ? t("settings.saved") : t("settings.save")}</button></div>
            </div>
          </div>
        </section>

        <aside className="col-span-4">
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("settings.coreStatus")}</h2></div>
            <div className="stat-list">
              <div className="stat-row"><span className="stat-label">{t("settings.db")}</span><span className="stat-value ok">{t("settings.dbEngine")}</span></div>
              <div className="stat-row"><span className="stat-label">{t("settings.encryption")}</span><span className="stat-value">{t("settings.encryptionValue")}</span></div>
              <div className="stat-row"><span className="stat-label">{t("settings.memory")}</span><span className="stat-value">{t("settings.memoryValue")}</span></div>
              <div className="stat-row"><span className="stat-label">{t("settings.engine")}</span><span className="stat-value">{t("settings.engineValue")}</span></div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("settings.notification")}</h2></div>
            <p className="muted" style={{ marginTop: 0, marginBottom: 12, lineHeight: 1.5 }}>{t("settings.notificationHint")}</p>
            <button type="button" className="secondary-btn" onClick={testNotification}>{t("settings.testNotification")}</button>
            {testNotice ? <div className="notice" style={{ marginTop: 12 }}><span className="notice-dot">●</span><span>{testNotice}</span></div> : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
