"use client";

import Link from "next/link";

const employmentLaw = [
  { label: "Employment Discrimination", href: "/practice/employment-discrimination" },
  { label: "Sexual Harassment", href: "/practice/sexual-harassment" },
  { label: "Pregnancy Discrimination", href: "/practice/pregnancy-discrimination" },
  { label: "Wrongful Termination", href: "/practice/wrongful-termination" },
  { label: "Racial Discrimination", href: "/practice/racial-discrimination" },
  { label: "Workplace Harassment", href: "/practice/workplace-harassment" },
  { label: "Paid Family Leave Violations", href: "/practice/paid-family-leave-violations" },
  { label: "FMLA Violations", href: "/practice/fmla-violations" },
  { label: "Labor Law Violations", href: "/practice/labor-law-violations" },
  { label: "Wage & Hour Violations", href: "/practice/wage-hour-violations" },
];

const civilRights = [
  { label: "Civil Rights Violations", href: "/practice/civil-rights-violations" },
  { label: "Police Brutality", href: "/practice/police-brutality" },
  { label: "Excessive Force", href: "/practice/excessive-force" },
  { label: "False Arrest", href: "/practice/false-arrest" },
  { label: "Malicious Prosecution", href: "/practice/malicious-prosecution" },
  { label: "Denial of Fair Trial", href: "/practice/denial-of-fair-trial" },
];

const legal = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
  { label: "Cookie Policy", href: "/cookie-policy" },
];

export default function Footer() {
  return (
    <footer className="bg-neutral-950 text-white">
      <div className="mx-auto max-w-6xl px-5 py-20">
        {/* Top */}
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-5">
            <div className="font-serif text-2xl tracking-tight text-white">
              Massimi Law PLLC
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              Straightforward legal services with no hidden surprises. We help
              clients navigate complexity with clarity and confidence.
            </p>
          </div>

          {/* Employment Law */}
          <div className="lg:col-span-3">
            <div className="mb-4 text-sm font-medium text-white">
              Employment Law
            </div>
            <ul className="space-y-3 text-sm">
              {employmentLaw.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-white/85 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Civil Rights */}
          <div className="lg:col-span-2">
            <div className="mb-4 text-sm font-medium text-white">
              Civil Rights
            </div>
            <ul className="space-y-3 text-sm">
              {civilRights.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-white/85 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2">
            <div className="mb-4 text-sm font-medium text-white">
              Contact
            </div>

            <div className="space-y-3 text-sm text-white/85">
              <div>
                <a
                  href="mailto:info@massimilaw.com"
                  className="hover:text-white"
                >
                  info@massimilaw.com
                </a>
              </div>
              <div>
                <a href="tel:+16462419800" className="hover:text-white">
                  +1 (646) 241-9800
                </a>
              </div>
              {/* Mailing address only (not an office clients visit). Keep it out of FirmSchema so Google
                  doesn't read it as a location: the Business Profile is a service-area profile. */}
              <address className="not-italic leading-relaxed text-white/85">
                <span className="text-white/75">Mailing address</span>
                <br />
                99 Wall Street, Suite 1264
                <br />
                New York, NY 10005
              </address>
              <div className="pt-2 text-xs text-white/75">
                © {new Date().getFullYear()} Massimi Law PLLC
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-white/15 pt-8 md:flex-row md:items-center">
          <div className="text-xs text-white/75">
            Attorney advertising. Prior results do not guarantee a similar
            outcome.
          </div>

          <ul className="flex flex-wrap gap-6 text-xs">
            {legal.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="text-white/75 hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
