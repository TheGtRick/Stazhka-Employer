"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { fmtDate, splitSkills } from "@/lib/constants";
import { openResume } from "@/lib/resume";
import type { Vacancy } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import { useT } from "@/lib/i18n";

export default function VacancyApplicants() {
  const { id } = useParams<{ id: string }>();
  const { t } = useT();
  const [v, setV] = useState<Vacancy | null>(null);
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const a = await supabase.from("vacancies").select("*").eq("id", id).single();
      setV(a.data as Vacancy | null);
      const b = await supabase
        .from("applications")
        .select("id,status,created_at,resume_path,resume_name,profiles(full_name,headline,university,study_year,skills)")
        .eq("vacancy_id", id)
        .order("created_at", { ascending: false });
      setApps(b.data ?? []);
      setLoading(false);
    })();
  }, [id]);

  if (!v) return <p className="text-sm text-stone-500">{t("Loading…")}</p>;
  const wanted = splitSkills(v.skills_wanted).map((s) => s.toLowerCase());

  return (
    <div>
      <Link href="/vacancies" className="text-sm text-stone-500 underline">
        ← {t("All vacancies")}
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{v.title}</h1>
          <p className="text-sm capitalize text-stone-600">
            {t(v.type)} · {v.category ? t(v.category) : ""} · {v.is_remote ? t("Remote") : v.city}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/candidates?vacancy=${v.id}`} className="btn-secondary">
            {t("Find candidates for this role")}
          </Link>
          <Link href={`/vacancies/${v.id}/edit`} className="btn-secondary">
            {t("Edit")}
          </Link>
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold">{t("Applicants ({n})", { n: apps.length })}</h2>
      <div className="card overflow-x-auto p-0">
        {loading ? (
          <p className="p-5 text-sm text-stone-500">{t("Loading…")}</p>
        ) : apps.length === 0 ? (
          <p className="p-5 text-sm text-stone-500">{t("No applicants yet.")}</p>
        ) : (
          <table className="w-full">
            <thead className="border-b border-stone-200">
              <tr>
                <th className="th">{t("Candidate")}</th>
                <th className="th">{t("Skill match")}</th>
                <th className="th">{t("Applied")}</th>
                <th className="th">{t("Status")}</th>
                <th className="th" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {apps.map((a) => {
                const have = splitSkills(a.profiles?.skills).map((s) => s.toLowerCase());
                const match = wanted.filter((w) => have.includes(w)).length;
                return (
                  <tr key={a.id}>
                    <td className="td">
                      <div className="font-medium">{a.profiles?.full_name || t("Student")}</div>
                      <div className="text-xs text-stone-500">
                        {[a.profiles?.university, a.profiles?.study_year && t(a.profiles.study_year)].filter(Boolean).join(" · ")}
                      </div>
                    </td>
                    <td className="td">{wanted.length ? t("{a} of {b}", { a: match, b: wanted.length }) : "—"}</td>
                    <td className="td">{fmtDate(a.created_at)}</td>
                    <td className="td">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="td space-x-3 text-right">
                      {a.resume_path && (
                        <button className="text-brand underline" onClick={() => openResume(a.resume_path)}>
                          {t("Resume")}
                        </button>
                      )}
                      <Link href={`/applications/${a.id}`} className="text-brand underline">
                        {t("Open")}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
