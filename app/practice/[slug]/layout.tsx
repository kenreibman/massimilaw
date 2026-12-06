import type { Metadata } from "next";
import { practiceAreas } from "@/app/data/practiceAreas";

export function generateStaticParams() {
  return Object.keys(practiceAreas).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = practiceAreas[slug];
  if (!area) return {};
  return {
    title: { absolute: `${area.h1} | Massimi Law PLLC` },
    description: area.metaDescription,
    alternates: { canonical: `/practice/${slug}` },
    openGraph: {
      title: `${area.h1} | Massimi Law PLLC`,
      description: area.metaDescription,
      url: `/practice/${slug}`,
      type: "website",
    },
  };
}

export default function PracticeAreaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
