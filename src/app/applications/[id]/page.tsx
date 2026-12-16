"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";
import { REJECTION_REASONS, fmtDate, initials, splitSkills } from "@/lib/constants";
import { openResume } from "@/lib/resume";
import type { AppStatus } from "@/lib/types";
import Chat from "@/components/Chat";
import Translatable from "@/components/Translatable";
import StatusBadge from "@/components/StatusBadge";
import { translateKnown, useT } from "@/lib/i18n";

const STATUSES: { key: AppStatus; label: string }[] = [
  { key: "sent", label: "New" },
  { key: "viewed", label: "Viewed" },
  { key: "replied", label: "Replied" },
];

export default function ApplicationPage() {
  const { id } = useParams<{ id: string }>();
  const { session } = useEmployer();
  const { t, lang } = useT();
  const [app, setApp] = useState<any>(null);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("applications")
      .select("*, vacancies(id,title,company_name), profiles(*)")
      .eq("id", id)
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    setApp(data);
    setNote(data.note ?? "");
    // Opening an application marks it as viewed, so the student sees it in their tracker.
    if (data.status === "sent") {
      await supabase.from("applications").update({ status: "viewed" }).eq("id", id);
      setApp({ ...data, status: "viewed" });
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(status: AppStatus) {
    const { error } = await supabase.from("applications").update({ status }).eq("id", id);
    if (error) {
      setError(error.message);
      return;
    }
    setError("");
    setRejecting(false);
    // The database clears the reason when the status is no longer "rejected".
    setApp((a: any) => ({ ...a, status, ...(status !== "rejected" ? { rejection_reason: null, rejected_at: null } : {}) }));
  }

  // "Not selected" always comes with a reason, so the student is not left guessing.
  async function reject() {
    const text = reason.trim();
    if (!text) {
      setError(t("Pick or write a short reason. The student will see it."));
      return;
    }
    const { error } = await supabase
      .from("applications")
      .update({ status: "rejected", rejection_reason: text.slice(0, 500) })
      .eq("id", id);
    if (error) {
      setError(error.message);
      return;
    }
    setError("");
    setRejecting(false);
    setApp((a: any) => ({ ...a, status: "rejected", rejection_reason: text, rejected_at: a.rejected_at ?? new Date().toISOString() }));
  }

  async function saveNote() {
    const { error } = await supabase.from("applications").update({ note: note.trim() || null }).eq("id", id);
    if (error) setError(error.message);
    else {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  }

  // Replying in the chat marks the application as replied.
  async function onSent() {
    // A chat message after "Not selected" does not undo the decision.
    if (app && app.status !== "replied" && app.status !== "rejected") await setStatus("replied");
  }

  if (error && !app) return <p className="text-sm text-red-600">{error}</p>;
  if (!app) return <p className="text-sm text-stone-500">{t("Loading…")}</p>;

  const p = app.profiles ?? {};
  const skills = splitSkills(p.skills);

  return (
    <div>
      <Link href={`/vacancies/${app.vacancies?.id}`} className="text-sm text-stone-500 underline">
        ← {app.vacancies?.title}
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-light text-lg font-bold text-brand-dark">
                {initials(p.full_name)}
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-bold">{p.full_name || t("Student")}</h1>
                {p.headline && <p className="text-sm">{p.headline}</p>}
                <p className="text-sm text-stone-500">
                  {[p.university, p.study_year && t(p.study_year), p.city].filter(Boolean).join(" · ")}
                </p>
                {p.email && (
                  <a href={`mailto:${p.email}`} className="text-sm text-brand underline">
                    {p.email}
                  </a>
                )}
              </div>
            </div>

            {p.about && (
              <div className="mt-4">
                <Translatable text={p.about} className="whitespace-pre-line text-sm text-stone-700" />
              </div>
            )}

            {skills.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span key={s} className="rounded-full bg-brand-light px-2.5 py-1 text-xs text-brand-dark">
                    {s}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-5 flex items-center justify-between rounded-lg bg-stone-50 p-3">
              <div className="min-w-0 text-sm">
                <div className="truncate font-medium">{app.resume_name ?? t("No resume attached")}</div>
                <div className="text-xs text-stone-500">{t("Applied {date}", { date: fmtDate(app.created_at) })}</div>
                {app.viewed_at && <div className="text-xs text-stone-500">{t("Viewed {date}", { date: fmtDate(app.viewed_at) })}</div>}
                {app.replied_at && <div className="text-xs text-stone-500">{t("Replied {date}", { date: fmtDate(app.replied_at) })}</div>}
                {app.rejected_at && <div className="text-xs text-stone-500">{t("Not selected {date}", { date: fmtDate(app.rejected_at) })}</div>}
              </div>
              {app.resume_path && (
                <button className="btn" onClick={() => openResume(app.resume_path)}>
                  {t("Open resume (PDF)")}
                </button>
              )}
            </div>
          </div>

          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">{t("Application status")}</h2>
              <StatusBadge status={app.status} />
            </div>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setStatus(s.key)}
                  className={app.status === s.key ? "btn" : "btn-secondary"}
                >
                  {t(s.label)}
                </button>
              ))}
              <button
                onClick={() => {
                  setReason(app.rejection_reason ? translateKnown(lang, app.rejection_reason) : "");
                  setRejecting(true);
                }}
                className={
                  app.status === "rejected"
                    ? "btn-danger"
                    : "btn-danger-outline"
                }
              >
                {t("Not selected")}
              </button>
            </div>

            {app.status === "rejected" && !rejecting && (
              <div className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                <div className="font-medium">{t("Reason shown to the student")}</div>
                <div className="mt-1 whitespace-pre-line">{app.rejection_reason ? translateKnown(lang, app.rejection_reason) : t("No reason given.")}</div>
              </div>
            )}

            {rejecting && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50/50 p-3">
                <div className="text-sm font-medium">{t("Why is this candidate not selected?")}</div>
                <p className="mt-1 text-xs text-stone-500">
                  {t("The student sees this reason in the app. A short, honest answer helps them improve.")}
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  {REJECTION_REASONS.map((r) => (
                    <label key={r} className="flex cursor-pointer items-start gap-2 text-sm">
                      <input
                        type="radio"
                        name="reason"
                        className="mt-1"
                        checked={reason === t(r)}
                        onChange={() => setReason(t(r))}
                      />
                      <span>{t(r)}</span>
                    </label>
                  ))}
                </div>
                <textarea
                  className="input mt-3"
                  rows={2}
                  maxLength={500}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={t("Or write your own reason, for example what skill to improve.")}
                />
                <div className="mt-2 flex gap-2">
                  <button className="btn-danger" onClick={reject}>
                    {t("Send answer to student")}
                  </button>
                  <button className="btn-secondary" onClick={() => setRejecting(false)}>
                    {t("Cancel")}
                  </button>
                </div>
              </div>
            )}
            <label className="label mt-4">{t("Note shown to the student (optional)")}</label>
            <textarea
              className="input"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("For example: we will invite you to an interview next week.")}
            />
            <button className="btn-secondary mt-2" onClick={saveNote}>
              {saved ? t("Saved ✓") : t("Save note")}
            </button>
            {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
          </div>
        </div>

        {session && (
          <Chat
            applicationId={id}
            myId={session.user.id}
            otherLabel={p.full_name || t("the candidate")}
            onSent={onSent}
          />
        )}
      </div>
    </div>
  );
}
