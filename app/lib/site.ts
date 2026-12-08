export const SITE_URL = "https://www.massimilaw.com";

// The picture shown when a page is shared by text, email or social (1200x630).
export const OG_IMAGE = {
  url: "/images/og.png",
  width: 1200,
  height: 630,
  alt: "Massimi Law PLLC, employment and civil rights lawyer in New York. (646) 241-9800",
};

// The case and referral forms email Jessica through Resend. Keep this false until
// RESEND_API_KEY, INQUIRY_TO and INQUIRY_FROM are set in Vercel and a test send works;
// otherwise every visitor who fills one in gets "temporarily unavailable".
export const FORMS_LIVE = true;
