import type { Metadata } from "next";
import ReviewTool from "./ReviewTool";

export const metadata: Metadata = {
  title: "Review requests - Massimi Law PLLC",
  robots: { index: false, follow: false },
};

export default function ReviewsPage() {
  return (
    <main className="bg-neutral-50 py-16">
      <div className="mx-auto max-w-2xl px-5">
        <h1 className="font-serif text-4xl text-black">Ask for reviews</h1>
        <p className="mt-3 text-sm leading-relaxed text-black/60">
          Add one client per line: their name, then their email or phone number. Emails are sent
          for you. For phone numbers, tap each button to open Messages with the text ready, then hit
          send. Nothing you enter here is saved.
        </p>
        <ReviewTool />
      </div>
    </main>
  );
}
