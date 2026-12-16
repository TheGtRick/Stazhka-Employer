"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import VacancyForm from "@/components/VacancyForm";
import type { Vacancy } from "@/lib/types";
import { useT } from "@/lib/i18n";

export default function EditVacancyPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useT();
  const [v, setV] = useState<Vacancy | null>(null);

  useEffect(() => {
    supabase
      .from("vacancies")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => setV(data as Vacancy | null));
  }, [id]);

  return (
    <div className="max-w-2xl">
      <h1 className="mb-5 text-2xl font-bold">{t("Edit vacancy")}</h1>
      {v ? <VacancyForm initial={v} /> : <p className="text-sm text-stone-500">{t("Loading…")}</p>}
    </div>
  );
}
