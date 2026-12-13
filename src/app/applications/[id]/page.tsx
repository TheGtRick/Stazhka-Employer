"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";
import { fmtDate, initials, splitSkills } from "@/lib/constants";
import { openResume } from "@/lib/resume";
import type { AppStatus } from "@/lib/types";
import Chat from "@/components/Chat";
import StatusBadge from "@/components/StatusBadge";

const STATUSES: { key: AppStatus; label: string }[] = [
  { key: "sent", label: "New" },
  { key: "viewed", label: "Viewed" },
  { key: "replied", label: "Replied" },
];

export default function ApplicationPage() {
  const { id } = useParams<{ id: string }>();
  const { session } = useEmployer();
  const [app, setApp] = useState<any>(null);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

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
    await supabase.from("applications").update({ status }).eq("id", id);
    setApp((a: any) => ({ ...a, status }));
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
    if (app && app.status !== "replied") await setStatus("replied");
  }

  if (error && !app) return <p className="text-sm text-red-600">{error}</p>;
  if (!app) return <p className="text-sm text-stone-500">Loading…</p>;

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
                <h1 className="text-xl font-bold">{p.full_name || "Student"}</h1>
                {p.headline && <p className="text-sm">{p.headline}</p>}
                <p className="text-sm text-stone-500">
                  {[p.university, p.study_year, p.city].filter(Boolean).join(" · ")}
                </p>
                {p.email && (
                  <a href={`mailto:${p.email}`} className="text-sm text-brand underline">
                    {p.email}
                  </a>
                )}
              </div>
            </div>

            {p.about && <p className="mt-4 whitespace-pre-line text-sm text-stone-700">{p.about}</p>}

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
                <div className="truncate font-medium">{app.resume_name ?? "No resume attached"}</div>
                <div className="text-xs text-stone-500">Applied {fmtDate(app.created_at)}</div>
                {app.viewed_at && <div className="text-xs text-stone-500">Viewed {fmtDate(app.viewed_at)}</div>}
                {app.replied_at && <div className="text-xs text-stone-500">Replied {fmtDate(app.replied_at)}</div>}
              </div>
              {app.resume_path && (
                <button className="btn" onClick={() => openResume(app.resume_path)}>
                  Open resume (PDF)
                </button>
              )}
            </div>
          </div>

          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Application status</h2>
              <StatusBadge status={app.status} />
            </div>
            <div className="flex gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setStatus(s.key)}
                  className={app.status === s.key ? "btn" : "btn-secondary"}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <label className="label mt-4">Note shown to the student (optional)</label>
            <textarea
              className="input"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="For example: we will invite you to an interview next week."
            />
            <button className="btn-secondary mt-2" onClick={saveNote}>
              {saved ? "Saved ✓" : "Save note"}
            </button>
            {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
          </div>
        </div>

        {session && (
          <Chat
            applicationId={id}
            myId={session.user.id}
            otherLabel={p.full_name || "the candidate"}
            onSent={onSent}
          />
        )}
      </div>
    </div>
  );
}
