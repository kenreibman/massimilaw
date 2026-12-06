"use client";

import { Mail, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import InquiryForm from "../components/InquiryForm";

export default function Contact() {
  // The home page already has the form in its case evaluation section.
  const showForm = usePathname() !== "/";

  return (
    <section className="bg-neutral-100 py-24" id="contact">
      <div className={`mx-auto px-5 ${showForm ? "grid max-w-6xl items-start gap-12 lg:grid-cols-2" : "max-w-2xl text-center"}`}>
        <div className={showForm ? "lg:pt-6" : ""}>
          <div className="mb-3 text-xs font-medium uppercase tracking-widest text-black/70">Free Consultation</div>

          <h2 className="font-serif text-4xl leading-tight tracking-tight text-black md:text-5xl">
            Let&apos;s talk about your case.
          </h2>

          <p className={`mt-4 max-w-md text-base leading-relaxed text-black/75 ${showForm ? "" : "mx-auto"}`}>
            Tell us what you&apos;re dealing with and we&apos;ll help you understand next steps. Give us a call or
            send us a message. We&apos;re here to help.
          </p>

          <div className={`mt-10 flex flex-col gap-6 ${showForm ? "items-start" : "items-center"}`}>
            <a
              href="tel:+16462419800"
              className="inline-flex items-center gap-2 rounded-md bg-black px-8 py-4 text-base font-medium text-white transition-colors hover:bg-black/80"
            >
              <Phone className="h-5 w-5" />
              Call (646) 241-9800
            </a>

            <a
              href="mailto:info@massimilaw.com"
              className="inline-flex items-center gap-2 text-sm text-black/80 underline-offset-4 hover:text-black hover:underline"
            >
              <Mail className="h-4 w-4" />
              info@massimilaw.com
            </a>
          </div>

          <p className="mt-8 text-sm text-black/70">Response time: within 1 business day</p>
        </div>

        {showForm && (
          <div className="rounded-2xl border border-black/15 bg-white p-6 shadow-xl shadow-black/5 sm:p-8">
            <InquiryForm placement="page_bottom" />
          </div>
        )}
      </div>
    </section>
  );
}
