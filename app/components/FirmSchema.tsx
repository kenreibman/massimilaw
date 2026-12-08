import { practiceAreas } from "@/app/data/practiceAreas";
import { SITE_URL } from "@/app/lib/site";

// Site-wide structured data so Google can tie the site, the phone number and
// the (future) Business Profile to one firm. No street address: she has no
// public office.
const schema = {
  "@context": "https://schema.org",
  "@type": "LegalService",
  "@id": `${SITE_URL}/#firm`,
  name: "Massimi Law PLLC",
  legalName: "Massimi Law PLLC",
  url: SITE_URL,
  telephone: "+1-646-241-9800",
  email: "info@massimilaw.com",
  image: `${SITE_URL}/images/hero.webp`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "New York",
    addressRegion: "NY",
    addressCountry: "US",
  },
  // Same list as the Google Business Profile's service areas, so the two agree.
  areaServed: [
    { "@type": "City", name: "Manhattan, NY" },
    { "@type": "City", name: "Brooklyn, NY" },
    { "@type": "City", name: "Queens, NY" },
    { "@type": "City", name: "The Bronx, NY" },
    { "@type": "City", name: "Staten Island, NY" },
    { "@type": "AdministrativeArea", name: "Nassau County, NY" },
    { "@type": "AdministrativeArea", name: "Suffolk County, NY" },
    { "@type": "AdministrativeArea", name: "Westchester County, NY" },
  ],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "00:00",
    closes: "23:59",
  },
  founder: {
    "@type": "Person",
    name: "Jessica Massimi",
    jobTitle: "Attorney",
    url: `${SITE_URL}/about`,
  },
  knowsAbout: Object.values(practiceAreas).map((a) => a.title),
};

export default function FirmSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
