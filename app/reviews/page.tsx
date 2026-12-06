import type { Metadata } from "next";
import ReviewTool from "./ReviewTool";

export const metadata: Metadata = {
  title: "Review requests",
  robots: { index: false, follow: false },
};

export default function ReviewsPage() {
  return (
    <main className="bg-neutral-50 py-16">
      <div className="mx-auto max-w-2xl px-5">
        <h1 className="font-serif text-4xl text-black">Ask for reviews</h1>
        <p className="mt-3 text-sm leading-relaxed text-black/60">
          Paste your past-client list straight from Excel or Google Sheets, or upload a CSV. Each
          row needs an email or phone number; names are used for the greeting. Emails are sent for
          you. For phone numbers, tap each button to open Messages with the text ready, then hit
          send. The list stays on this device until everyone has been contacted, and is only used to send these requests.
        </p>
        <ReviewTool />
      </div>
    </main>
  );
}
