import type { Metadata } from "next";
import PassForm from "./PassForm";

export const metadata: Metadata = {
  title: "Pass a caller",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Pass a caller", statusBarStyle: "default" },
};

export default function PassPage() {
  return (
    <main className="min-h-screen bg-neutral-50 py-10">
      <div className="mx-auto max-w-md px-5">
        <h1 className="font-serif text-3xl text-black">Pass a caller</h1>
        <p className="mt-2 text-sm leading-relaxed text-black/60">
          For calls you can&apos;t take. A partner lawyer gets their details by email right away, and you&apos;ll see
          who it went to so you can tell the caller.
        </p>
        <PassForm />
      </div>
    </main>
  );
}
