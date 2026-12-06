import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Practice Areas: Employment & Civil Rights Law",
  description:
    "Employment discrimination, sexual harassment, pregnancy discrimination, wrongful termination, wage and hour, police misconduct, false arrest and malicious prosecution cases in New York. Free case review.",
  alternates: { canonical: "/practice" },
};

export default function PracticeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
