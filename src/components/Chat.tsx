"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Message } from "@/lib/types";
import { translateMessage, useT } from "@/lib/i18n";
import Translatable from "@/components/Translatable";
import { fmtDateTime } from "@/lib/constants";

export default function Chat({
  applicationId,
  myId,
  otherLabel,
  onSent,
}: {
  applicationId: string;
  myId: string;
  otherLabel: string;
  onSent?: () => void;
}) {
  const { t, lang } = useT();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .eq("application_id", applicationId)
      .order("created_at", { ascending: true });
    const next = (data ?? []) as Message[];
    setMessages((prev) =>
      prev.length === next.length && prev[prev.length - 1]?.id === next[next.length - 1]?.id ? prev : next
    );
  }, [applicationId]);

  // Checks for new messages every 4 seconds.
  useEffect(() => {
    load();
    const timer = setInterval(load, 4000);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send() {
    const body = text.trim();
    if (!body) return;
    setSending(true);
    setError("");
    const { error } = await supabase
      .from("messages")
      .insert({ application_id: applicationId, sender_id: myId, body });
    setSending(false);
    if (error) {
      setError(error.message);
      return;
    }
    setText("");
    await load();
    onSent?.();
  }

  return (
    <div className="card flex h-[520px] flex-col p-0">
      <div className="border-b border-stone-200 px-4 py-3 text-sm font-semibold">{t("Chat with {name}", { name: otherLabel })}</div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="pt-10 text-center text-sm text-stone-500">
            {t("No messages yet. Write to the candidate to start the conversation.")}
          </p>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === myId;
          return (
            <div key={m.id} className={mine ? "text-right" : "text-left"}>
              <div
                className={`inline-block max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-left text-sm ${
                  mine ? "bg-brand text-white" : "border border-stone-200 bg-white"
                }`}
              >
                {mine || translateMessage(lang, m.body) !== m.body ? (
                  translateMessage(lang, m.body)
                ) : (
                  <Translatable text={m.body} />
                )}
              </div>
              <div className="mt-0.5 text-[10px] text-stone-400">
                {fmtDateTime(m.created_at)}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      {error && <p className="px-4 text-xs text-red-600">{error}</p>}
      <div className="flex gap-2 border-t border-stone-200 p-3">
        <textarea
          className="input h-10 resize-none"
          rows={1}
          placeholder={t("Write a message… (Enter to send)")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button className="btn" onClick={send} disabled={sending || !text.trim()}>
          {t("Send")}
        </button>
      </div>
    </div>
  );
}
