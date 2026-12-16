"use client";
import VacancyForm from "@/components/VacancyForm";
import { useT } from "@/lib/i18n";

export default function NewVacancyPage() {
  const { t } = useT();
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">{t("Post a vacancy")}</h1>
      <p className="mb-5 mt-1 text-sm text-stone-600">
        {t("Be clear about tasks, pay and the experience you expect. Students see all of this before they apply.")}
      </p>
      <VacancyForm />
    </div>
  );
}
