import { useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";

type Msg = { id: string; role: "user" | "assistant"; text: string };

export function AiAssistantView({ aiEnabled, hasApiKey }: { aiEnabled: boolean; hasApiKey: boolean }) {
  const { t } = useI18n();
  const [messages, setMessages] = useState<Msg[]>([{ id: "m1", role: "assistant", text: t("assistant.welcome") }]);
  const [input, setInput] = useState("");
  const [context, setContext] = useState({ today: true, week: false, month: false, year: false });

  const contextLabel = useMemo(() => {
    const labels: Record<string, string> = { today: t("assistant.ctx.today"), week: t("assistant.ctx.week"), month: t("assistant.ctx.month"), year: t("assistant.ctx.year") };
    const parts = Object.entries(context).filter(([, v]) => v).map(([k]) => labels[k]);
    return parts.length ? parts.join(", ") : t("assistant.ctx.none");
  }, [context, t]);

  function push(text: string) {
    const value = text.trim();
    if (!value) return;
    const user: Msg = { id: `u-${Date.now()}`, role: "user", text: value };
    const reply = aiEnabled && hasApiKey ? t("assistant.replyOn", { context: contextLabel }) : t("assistant.replyOff", { context: contextLabel });
    setMessages((m) => [...m, user, { id: `a-${Date.now()}`, role: "assistant", text: reply }]);
    setInput("");
  }

  function quick(kind: "organize" | "summarize" | "reminders") {
    const map = { organize: t("assistant.prompt.organize"), summarize: t("assistant.prompt.summarize"), reminders: t("assistant.prompt.reminders") } as const;
    push(map[kind]);
  }

  return (
    <div className="view-enter">
      <div className="page-header">
        <div className="page-header-main"><h1 className="page-title">{t("assistant.title")}</h1><p className="page-sub">{t("assistant.subtitle")}</p></div>
      </div>
      <div className="grid-12">
        <section className="col-span-8">
          <div className="notice"><span className="notice-dot">●</span><span>{aiEnabled && hasApiKey ? t("assistant.noticeOn") : t("assistant.noticeOff")}</span></div>
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("assistant.conversation")}</h2><span className="card-meta">{t("assistant.context")}: {contextLabel}</span></div>
            <div className="chat-list" aria-live="polite">
              {messages.map((m) => (
                <div key={m.id} className={m.role === "user" ? "msg user" : "msg"}>
                  <div className="msg-name">{m.role === "user" ? t("assistant.you") : t("assistant.bot")}</div>
                  <div className="msg-text">{m.text}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("assistant.composer")}</h2></div>
            <div className="composer-row">
              <input className="input" placeholder={t("assistant.placeholder")} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") push(input); }} />
              <button type="button" className="primary-btn" onClick={() => push(input)}>{t("assistant.send")}</button>
            </div>
          </div>
        </section>
        <aside className="col-span-4">
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("assistant.sharedContext")}</h2></div>
            <div className="settings-stack">
              {([["today", t("assistant.ctx.today")], ["week", t("assistant.ctx.week")], ["month", t("assistant.ctx.month")], ["year", t("assistant.ctx.year")]] as const).map(([key, label]) => (
                <label key={key} className="check-row"><input type="checkbox" checked={context[key]} onChange={(e) => setContext((c) => ({ ...c, [key]: e.target.checked }))} /><span>{label}</span></label>
              ))}
              <div className="section-note">{t("assistant.contextHint")}</div>
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h2 className="card-title">{t("assistant.quickActions")}</h2></div>
            <div className="settings-stack">
              <button type="button" className="secondary-btn" onClick={() => quick("organize")}>{t("assistant.organize")}</button>
              <button type="button" className="secondary-btn" onClick={() => quick("summarize")}>{t("assistant.summarize")}</button>
              <button type="button" className="secondary-btn" onClick={() => quick("reminders")}>{t("assistant.prepareReminders")}</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
