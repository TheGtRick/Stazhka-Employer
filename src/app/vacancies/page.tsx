"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useEmployer } from "@/lib/employer-context";
import { fmtDate } from "@/lib/constants";
import { useT } from "@/lib/i18n";

export default function VacanciesPage() {
  const { session } = useEmployer();
  const { t } = useT();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!session) return;
    const { data } = await supabase
      .from("vacancies")
      .select("*, applications(count)")
      .eq("employer_id", session.user.id)
      .order("created_at", { ascending: false });
    setRows(data ?? []);
    setLoading(false);
  }, [session]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggle(v: any) {
    await supabase.from("vacancies").update({ is_active: !v.is_active }).eq("id", v.id);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("Vacancies")}</h1>
        <Link href="/vacancies/new" className="btn">
          {t("Post a vacancy")}
        </Link>
      </div>

      <div className="card mt-5 overflow-x-auto p-0">
        {loading ? (
          <p className="p-5 text-sm text-stone-500">{t("Loading…")}</p>
        ) : rows.length === 0 ? (
          <p className="p-5 text-sm text-stone-500">{t("You have not posted any vacancies yet.")}</p>
        ) : (
          <table className="w-full">
            <thead className="border-b border-stone-200">
              <tr>
                <th className="th">{t("Role")}</th>
                <th className="th">{t("Posted")}</th>
                <th className="th">{t("Applicants")}</th>
                <th className="th">{t("Visibility")}</th>
                <th className="th" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rows.map((v) => (
                <tr key={v.id}>
                  <td className="td">
                    <div className="font-medium">{v.title}</div>
                    <div className="text-xs capitalize text-stone-500">
                      {t(v.type)} · {v.category ? t(v.category) : ""}
                    </div>
                  </td>
                  <td className="td">{fmtDate(v.created_at)}</td>
                  <td className="td">{v.applications?.[0]?.count ?? 0}</td>
                  <td className="td">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        v.is_active ? "bg-emerald-100 text-emerald-800" : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {v.is_active ? t("Live") : t("Hidden")}
                    </span>
                  </td>
                  <td className="td space-x-3 text-right">
                    <Link href={`/vacancies/${v.id}`} className="text-brand underline">
                      {t("Applicants")}
                    </Link>
                    <Link href={`/vacancies/${v.id}/edit`} className="text-brand underline">
                      {t("Edit")}
                    </Link>
                    <button className="text-stone-500 underline" onClick={() => toggle(v)}>
                      {v.is_active ? t("Hide") : t("Show")}
                    </button>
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
