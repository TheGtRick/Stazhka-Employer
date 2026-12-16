"use client";
import { useT } from "@/lib/i18n";
import type { PasswordCheck } from "@/lib/password";

const STYLE = {
  weak: { label: "Weak password", bar: "bg-red-500", text: "text-red-600", filled: 1 },
  normal: { label: "Okay password", bar: "bg-amber-500", text: "text-amber-700", filled: 2 },
  strong: { label: "Strong password", bar: "bg-emerald-500", text: "text-emerald-700", filled: 3 },
};

export default function PasswordStrength({ check }: { check: PasswordCheck }) {
  const { t } = useT();
  const s = STYLE[check.strength];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= s.filled ? s.bar : "bg-stone-200"}`} />
        ))}
      </div>
      <div className={`mt-1 text-xs font-semibold ${s.text}`}>{t(s.label)}</div>
      {check.problem && <div className="mt-1 text-xs text-red-600">{t(check.problem)}</div>}
      <ul className="mt-1 space-y-0.5 text-xs">
        {check.checks.map((c) => (
          <li key={c.key} className={c.ok ? "text-emerald-700" : "text-stone-500"}>
            {c.ok ? "✓" : "○"} {t(c.key)}
          </li>
        ))}
      </ul>
    </div>
  );
}
