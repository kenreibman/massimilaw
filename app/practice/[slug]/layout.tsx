import type { Metadata } from "next";
import { practiceAreas } from "@/app/data/practiceAreas";
import { OG_IMAGE } from "@/app/lib/site";

// Only the 16 real practice pages exist; any other /practice/... address is a true 404, not a soft one.
export const dynamicParams = false;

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
      siteName: "Massimi Law PLLC",
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  };
}

export default function PracticeAreaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
