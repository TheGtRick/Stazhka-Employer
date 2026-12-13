"use client";
import VacancyForm from "@/components/VacancyForm";

export default function NewVacancyPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">Post a vacancy</h1>
      <p className="mb-5 mt-1 text-sm text-stone-600">
        Be clear about tasks, pay and the experience you expect. Students see all of this before they apply.
      </p>
      <VacancyForm />
    </div>
  );
}
