"use client";
import { useT } from "@/lib/i18n";

const STYLES: Record<string, string> = {
  sent: "bg-stone-100 text-stone-700",
  viewed: "bg-amber-100 text-amber-800",
  replied: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-700",
};

const LABELS: Record<string, string> = {
  sent: "New",
  viewed: "Viewed",
  replied: "Replied",
  rejected: "Not selected",
};

export default function StatusBadge({ status }: { status: string }) {
  const { t } = useT();
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[status] ?? STYLES.sent}`}>
      {LABELS[status] ? t(LABELS[status]) : status}
    </span>
  );
}
