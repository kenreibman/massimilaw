import type { Metadata } from "next";
import ReferForm from "./ReferForm";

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
    <main className="bg-neutral-50 py-16">
      <div className="mx-auto max-w-5xl px-5">
        <p className="text-xs font-medium uppercase tracking-[0.15em]" style={{ color: "#9A8866" }}>
          For lawyers
        </p>
        <h1 className="mt-3 font-serif text-4xl text-black md:text-5xl">Send Jessica a client</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/60">
          Police misconduct, false arrest, malicious prosecution, job discrimination, harassment, pregnancy
          discrimination, retaliation and unpaid wages, anywhere in New York City, Long Island and Westchester.
        </p>

        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-xl border border-black/10 bg-white p-5">
              <div className="text-xs text-black/40">{i + 1}</div>
              <div className="mt-1 font-serif text-xl text-black">{step.title}</div>
              <p className="mt-2 text-sm leading-relaxed text-black/60">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-8 md:grid-cols-5">
          <div className="rounded-xl border border-black/10 bg-white p-6 md:col-span-3">
            <ReferForm />
          </div>
          <aside className="space-y-4 md:col-span-2">
            <div className="rounded-xl border border-black/10 bg-white p-6">
              <div className="font-serif text-xl text-black">Jessica Massimi, Esq.</div>
              <div className="text-sm text-black/50">Massimi Law PLLC</div>
              <a
                href="tel:+16462419800"
                className="mt-4 flex w-full items-center justify-center rounded-lg bg-black px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-black/80"
              >
                Call (646) 241-9800
              </a>
              <a
                href="/jessica-massimi.vcf"
                className="mt-3 flex w-full items-center justify-center rounded-lg border border-black/20 px-6 py-3 text-sm font-medium text-black transition-colors hover:bg-black hover:text-white"
              >
                Save her contact to your phone
              </a>
              <p className="mt-3 text-xs leading-relaxed text-black/45">
                So she&apos;s there next time a client brings up a bad arrest or a problem at work.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
