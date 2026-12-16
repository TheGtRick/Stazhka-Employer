"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";
import { STAGES, initials, splitSkills } from "@/lib/constants";
import { openResume } from "@/lib/resume";
import { useT } from "@/lib/i18n";

function Candidates() {
  const { session } = useEmployer();
  const { t } = useT();
  const params = useSearchParams();
  const [people, setPeople] = useState<any[]>([]);
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [vacancyId, setVacancyId] = useState(params.get("vacancy") ?? "");
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    (async () => {
      const p = await supabase
        .from("profiles")
        .select("id,full_name,headline,about,university,study_year,city,skills,resume_path,resume_name,email")
        .eq("role", "student");
      const v = await supabase
        .from("vacancies")
        .select("id,title,skills_wanted")
        .eq("employer_id", session.user.id);
      setPeople(p.data ?? []);
      setVacancies(v.data ?? []);
      setLoading(false);
    })();
  }, [session]);

  const wanted = useMemo(() => {
    const v = vacancies.find((x) => x.id === vacancyId);
    return splitSkills(v?.skills_wanted).map((s) => s.toLowerCase());
  }, [vacancies, vacancyId]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return people
      .filter((p) => {
        if (stage && p.study_year !== stage) return false;
        if (!needle) return true;
        return `${p.full_name} ${p.headline} ${p.university} ${p.skills}`.toLowerCase().includes(needle);
      })
      .map((p) => {
        const have = splitSkills(p.skills).map((s) => s.toLowerCase());
        const match = wanted.filter((w) => have.includes(w)).length;
        return { ...p, match };
      })
      .sort((a, b) => b.match - a.match);
  }, [people, q, stage, wanted]);

  return (
    <div>
      <h1 className="text-2xl font-bold">{t("Find candidates")}</h1>
      <p className="mt-1 text-sm text-stone-600">
        {t(
          "Students who chose to be visible to employers, plus people who applied to your vacancies. Pick one of your vacancies to rank candidates by skill match."
        )}
      </p>

      <div className="card mt-5 grid gap-3 sm:grid-cols-3">
        <div>
          <label className="label">{t("Search")}</label>
          <input
            className="input"
            placeholder={t("Name, skill or university")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div>
          <label className="label">{t("Study stage")}</label>
          <select className="input" value={stage} onChange={(e) => setStage(e.target.value)}>
            <option value="">{t("Any")}</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {t(s)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">{t("Rank for my vacancy")}</label>
          <select className="input" value={vacancyId} onChange={(e) => setVacancyId(e.target.value)}>
            <option value="">{t("No ranking")}</option>
            {vacancies.map((v) => (
              <option key={v.id} value={v.id}>
                {v.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mb-3 mt-5 text-sm text-stone-500">
        {loading ? t("Loading…") : t("Candidates: {n}", { n: list.length })}
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {list.map((p) => {
          const skills = splitSkills(p.skills);
          return (
            <div key={p.id} className="card">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-light font-bold text-brand-dark">
                  {initials(p.full_name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate font-semibold">{p.full_name || t("Student")}</div>
                    {wanted.length > 0 && (
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                        {t("{a} of {b} skills", { a: p.match, b: wanted.length })}
                      </span>
                    )}
                  </div>
                  {p.headline && <div className="text-sm">{p.headline}</div>}
                  <div className="text-xs text-stone-500">
                    {[p.university, p.study_year && t(p.study_year), p.city].filter(Boolean).join(" · ")}
                  </div>
                </div>
              </div>

              {skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {skills.map((s) => {
                    const hit = wanted.includes(s.toLowerCase());
                    return (
                      <span
                        key={s}
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          hit ? "bg-emerald-100 text-emerald-800" : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {s}
                      </span>
                    );
                  })}
                </div>
              )}

              {p.about && <p className="mt-3 line-clamp-3 text-sm text-stone-600">{p.about}</p>}

              <div className="mt-4 flex gap-3 text-sm">
                {p.resume_path && (
                  <button className="text-brand underline" onClick={() => openResume(p.resume_path)}>
                    {t("View resume")}
                  </button>
                )}
                {p.email && (
                  <a className="text-brand underline" href={`mailto:${p.email}`}>
                    {t("Send email")}
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!loading && list.length === 0 && (
        <p className="text-sm text-stone-500">
          {t("No candidates yet. Students appear here when they turn on “Visible to employers” in their profile.")}
        </p>
      )}
    </div>
  );
}

export default function CandidatesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-stone-500">…</p>}>
      <Candidates />
    </Suspense>
  );
}
