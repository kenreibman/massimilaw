import type { Metadata } from "next";
import ReferForm from "./ReferForm";
import { FORMS_LIVE } from "../lib/site";

export const metadata: Metadata = {
  title: "Send Jessica a client",
  description: "For lawyers: send a client to Jessica Massimi in under a minute. She calls them within one business day.",
  robots: { index: false, follow: false },
};

const STEPS = [
  { title: "You send the basics", body: "Your client's name and number, and a line about what happened. Under a minute." },
  { title: "Jessica calls them", body: "Within one business day, for a free review. Contingency, so no cost to your client." },
  { title: "You hear back", body: "She lets you know once they've connected, with your client's OK." },
];

export default function ReferPage() {
  return (
    <main className="bg-neutral-100 py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-5">
        <div className="grid gap-8 md:grid-cols-5 md:items-start">
          <div className="md:col-span-2 md:pt-4">
            <h1 className="font-serif text-4xl leading-tight text-black md:text-5xl">Send Jessica a client</h1>
            <p className="mt-4 text-base leading-relaxed text-black/75">
              Police misconduct, false arrest, malicious prosecution, job discrimination, harassment, pregnancy
              discrimination, retaliation and unpaid wages, anywhere in New York City, Long Island and Westchester.
            </p>
            <p className="mt-4 text-base font-medium text-black">Takes under a minute. She calls them within one business day.</p>
          </div>

          <div className="rounded-2xl border border-black/15 bg-white p-6 shadow-xl shadow-black/5 sm:p-8 md:col-span-3">
            {FORMS_LIVE ? (
              <ReferForm />
            ) : (
              <div>
                <div className="font-serif text-2xl text-black">Call or email Jessica directly.</div>
                <p className="mt-2 text-base text-black/75">
                  Give her your client&apos;s name and number and she&apos;ll take it from there.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <a
                    href="tel:+16462419800"
                    className="inline-flex items-center justify-center rounded-lg bg-black px-6 py-4 text-base font-medium text-white hover:bg-black/85"
                  >
                    Call (646) 241-9800
                  </a>
                  <a
                    href="mailto:info@massimilaw.com"
                    className="inline-flex items-center justify-center rounded-lg border border-black/50 px-6 py-4 text-base font-medium text-black hover:border-black"
                  >
                    info@massimilaw.com
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        <ul className="mt-14 grid gap-8 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.title} className="border-t border-black/20 pt-5">
              <div className="font-serif text-xl text-black">{step.title}</div>
              <p className="mt-2 text-sm leading-relaxed text-black/75">{step.body}</p>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-col gap-4 rounded-xl bg-neutral-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-serif text-xl">Jessica Massimi, Esq.</div>
            <div className="text-sm text-white/75">Massimi Law PLLC. Save her number for next time.</div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="tel:+16462419800"
              className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-medium text-black transition-colors hover:bg-white/90"
            >
              Call (646) 241-9800
            </a>
            <a
              href="/jessica-massimi.vcf"
              className="inline-flex items-center justify-center rounded-lg border border-white/40 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white hover:text-black"
            >
              Save her contact
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
