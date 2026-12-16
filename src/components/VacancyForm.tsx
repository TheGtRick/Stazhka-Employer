"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";
import { BEGINNER_REASONS, CATEGORIES, EXPERIENCE_LEVELS } from "@/lib/constants";
import type { Vacancy } from "@/lib/types";
import { useT } from "@/lib/i18n";

function experienceText(level: string, note: string) {
  const base = EXPERIENCE_LEVELS.find((l) => l.key === level)?.label ?? "No experience";
  const label = level === "none" ? "No experience required" : base;
  return note.trim() ? `${label} (${note.trim()})` : label;
}

export default function VacancyForm({ initial }: { initial?: Vacancy }) {
  const router = useRouter();
  const { session, profile } = useEmployer();
  const { t } = useT();
  const noteMatch = initial?.required_experience.match(/\((.*)\)/);

  const [f, setF] = useState({
    title: initial?.title ?? "",
    category: initial?.category ?? CATEGORIES[0],
    type: initial?.type ?? "internship",
    is_remote: initial?.is_remote ?? false,
    city: initial?.city ?? "Almaty",
    experience_level: initial?.experience_level ?? "none",
    experience_note: noteMatch?.[1] ?? "",
    tasks: initial?.tasks ?? "",
    pay: initial?.pay ?? "",
    is_paid: initial?.is_paid ?? true,
    duration: initial?.duration ?? "",
    expected_response_days: String(initial?.expected_response_days ?? 7),
    skills_wanted: initial?.skills_wanted ?? "",
    contact_link: initial?.contact_link ?? "",
    hours_per_week: initial?.hours_per_week ?? "",
    reasons: (initial?.beginner_reasons ?? []) as string[],
    confirmed: !!initial,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string) => (e: React.ChangeEvent<any>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!session || !profile) return;
    if (!f.confirmed) {
      setError(t("Please confirm that this role is open to beginners."));
      return;
    }
    setBusy(true);
    setError("");
    const payload = {
      title: f.title.trim(),
      category: f.category,
      type: f.type,
      is_remote: f.is_remote,
      city: f.is_remote ? null : f.city.trim() || null,
      experience_level: f.experience_level,
      required_experience: experienceText(f.experience_level, f.experience_note),
      tasks: f.tasks.trim(),
      pay: f.pay.trim() || null,
      is_paid: f.is_paid,
      duration: f.duration.trim() || null,
      expected_response_days: Number(f.expected_response_days) || 7,
      skills_wanted: f.skills_wanted.trim() || null,
      contact_link: f.contact_link.trim() || null,
      hours_per_week: f.hours_per_week.trim() || null,
      beginner_reasons: f.reasons,
      employer_confirmed: true,
    };

    const { error } = initial
      ? await supabase.from("vacancies").update(payload).eq("id", initial.id)
      : await supabase.from("vacancies").insert({
          ...payload,
          employer_id: session.user.id,
          company_name: profile.company_name || profile.full_name || "Company",
          is_active: true,
        });
    setBusy(false);
    if (error) setError(error.message);
    else router.push("/vacancies");
  }

  return (
    <form onSubmit={submit} className="card grid gap-4">
      <div>
        <label className="label">{t("Job title")}</label>
        <input className="input" value={f.title} onChange={set("title")} required placeholder={t("Social Media Intern")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">{t("Category")}</label>
          <select className="input" value={f.category} onChange={set("category")}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(c)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">{t("Type")}</label>
          <select className="input" value={f.type} onChange={set("type")}>
            <option value="internship">{t("Internship")}</option>
            <option value="part-time">{t("Part-time")}</option>
            <option value="full-time">{t("Full-time")}</option>
          </select>
        </div>
      </div>

      <div className="grid items-end gap-4 sm:grid-cols-2">
        <div>
          <label className="label">{t("City")}</label>
          <input className="input" value={f.city} onChange={set("city")} disabled={f.is_remote} />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={f.is_remote} onChange={set("is_remote")} /> {t("Remote role")}
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">{t("Experience required")}</label>
          <select className="input" value={f.experience_level} onChange={set("experience_level")}>
            {EXPERIENCE_LEVELS.map((l) => (
              <option key={l.key} value={l.key}>
                {t(l.label)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">{t("Experience note (optional)")}</label>
          <input
            className="input"
            value={f.experience_note}
            onChange={set("experience_note")}
            placeholder={t("pet projects count")}
          />
        </div>
      </div>

      <div>
        <label className="label">{t("Main tasks")}</label>
        <textarea
          className="input"
          rows={5}
          value={f.tasks}
          onChange={set("tasks")}
          required
          placeholder={t("What will the person actually do day to day?")}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">{t("Pay")}</label>
          <input className="input" value={f.pay} onChange={set("pay")} placeholder={t("100 000 KZT / month")} />
        </div>
        <div>
          <label className="label">{t("Duration (internships)")}</label>
          <input className="input" value={f.duration} onChange={set("duration")} placeholder={t("3 months")} />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={f.is_paid} onChange={set("is_paid")} /> {t("This role is paid")}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">{t("Useful skills (comma separated)")}</label>
          <input
            className="input"
            value={f.skills_wanted}
            onChange={set("skills_wanted")}
            placeholder="Excel, Canva, English B1"
          />
        </div>
        <div>
          <label className="label">{t("You promise to reply within (days)")}</label>
          <input
            className="input"
            type="number"
            min={1}
            max={30}
            value={f.expected_response_days}
            onChange={set("expected_response_days")}
          />
        </div>
      </div>

      <div>
        <label className="label">{t("Link to the original posting (optional)")}</label>
        <input className="input" value={f.contact_link} onChange={set("contact_link")} placeholder="https://" />
      </div>

      <div>
        <label className="label">{t("Hours per week")}</label>
        <input className="input" value={f.hours_per_week} onChange={set("hours_per_week")} placeholder={t("10-15 hours")} />
      </div>

      <div>
        <label className="label">{t("Why is this role good for a beginner? (students see this)")}</label>
        <div className="grid gap-2">
          {BEGINNER_REASONS.map((r) => (
            <label key={r.key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={f.reasons.includes(r.key)}
                onChange={(e) =>
                  setF({ ...f, reasons: e.target.checked ? [...f.reasons, r.key] : f.reasons.filter((k) => k !== r.key) })
                }
              />
              {t(r.label)}
            </label>
          ))}
        </div>
      </div>

      <label className="flex items-start gap-2 rounded-lg bg-brand-light p-3 text-sm">
        <input type="checkbox" className="mt-1" checked={f.confirmed} onChange={set("confirmed")} />
        <span>
          {t(
            "I confirm this role is open to people with little or no experience, and that we will reply to applicants within the time promised above. Students see this as the “beginner-friendly” label."
          )}
        </span>
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button className="btn" disabled={busy}>
          {busy ? t("Saving…") : initial ? t("Save changes") : t("Publish vacancy")}
        </button>
        <button type="button" className="btn-secondary" onClick={() => router.push("/vacancies")}>
          {t("Cancel")}
        </button>
      </div>
    </form>
  );
}
