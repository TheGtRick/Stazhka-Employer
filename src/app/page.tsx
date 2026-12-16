"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";
import { fmtDate } from "@/lib/constants";
import StatusBadge from "@/components/StatusBadge";
import { useT } from "@/lib/i18n";

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="card">
      <div className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</div>
      <div className="mt-1 text-3xl font-bold">{value}</div>
      {hint && <div className="mt-1 text-xs text-stone-500">{hint}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { session, profile } = useEmployer();
  const { t } = useT();
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    (async () => {
      const v = await supabase
        .from("vacancies")
        .select("id,title,is_active")
        .eq("employer_id", session.user.id);
      const a = await supabase
        .from("applications")
        .select("id,status,created_at,resume_name,profiles(full_name,university,study_year),vacancies(title,employer_id)")
        .order("created_at", { ascending: false });
      setVacancies(v.data ?? []);
      setApps((a.data ?? []).filter((x: any) => x.vacancies?.employer_id === session.user.id));
      setLoading(false);
    })();
  }, [session]);

  const open = vacancies.filter((v) => v.is_active).length;
  const waiting = apps.filter((a) => a.status === "sent").length;
  // A clear "not selected" is also an answer: students are not left waiting.
  const replied = apps.filter((a) => a.status === "replied" || a.status === "rejected").length;
  const rate = apps.length ? Math.round((replied / apps.length) * 100) : 0;

  return (
    <div>
      <h1 className="text-2xl font-bold">{t("Welcome, {name}", { name: profile?.company_name || profile?.full_name })}</h1>
      <p className="mt-1 text-sm text-stone-600">{t("Your hiring overview on Stazhka.")}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t("Open vacancies")} value={open} />
        <Stat label={t("Applications")} value={apps.length} />
        <Stat label={t("Waiting for you")} value={waiting} hint={t("New, not opened yet")} />
        <Stat label={t("Reply rate")} value={`${rate}%`} hint={t("Replied or gave a clear answer")} />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{t("Latest applications")}</h2>
        <Link href="/vacancies/new" className="btn">
          {t("Post a vacancy")}
        </Link>
      </div>

      <div className="card mt-3 overflow-x-auto p-0">
        {loading ? (
          <p className="p-5 text-sm text-stone-500">{t("Loading…")}</p>
        ) : apps.length === 0 ? (
          <p className="p-5 text-sm text-stone-500">
            {t("No applications yet. Post a vacancy and students will start applying from the app.")}
          </p>
        ) : (
          <table className="w-full">
            <thead className="border-b border-stone-200">
              <tr>
                <th className="th">{t("Candidate")}</th>
                <th className="th">{t("Role")}</th>
                <th className="th">{t("Applied")}</th>
                <th className="th">{t("Status")}</th>
                <th className="th" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {apps.slice(0, 8).map((a) => (
                <tr key={a.id}>
                  <td className="td">
                    <div className="font-medium">{a.profiles?.full_name || t("Student")}</div>
                    <div className="text-xs text-stone-500">
                      {[a.profiles?.university, a.profiles?.study_year && t(a.profiles.study_year)].filter(Boolean).join(" · ")}
                    </div>
                  </td>
                  <td className="td">{a.vacancies?.title}</td>
                  <td className="td">{fmtDate(a.created_at)}</td>
                  <td className="td">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="td text-right">
                    <Link href={`/applications/${a.id}`} className="text-brand underline">
                      {t("Open")}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
