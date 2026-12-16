import "./globals.css";
import type { Metadata } from "next";
import { LangProvider } from "@/lib/i18n";
import { EmployerProvider } from "@/lib/employer-context";
import Shell from "@/components/Shell";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "Stazhka for Employers",
  description: "Post beginner-friendly roles and find interns and graduates in Kazakhstan.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LangProvider>
          <EmployerProvider>
            <Shell>{children}</Shell>
          </EmployerProvider>
        </LangProvider>
        {/* Vercel Web Analytics: visits and pages. Turn it on in Vercel -> Project -> Analytics. */}
        <Analytics />
      </body>
    </html>
  );
}
