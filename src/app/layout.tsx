import "./globals.css";
import type { Metadata } from "next";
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
        <EmployerProvider>
          <Shell>{children}</Shell>
        </EmployerProvider>
        {/* Vercel Web Analytics: visits and pages. Turn it on in Vercel -> Project -> Analytics. */}
        <Analytics />
      </body>
    </html>
  );
}
