import type { Metadata } from "next";
import Hero from "./sections/Hero";
import Services from "./sections/Services";
import About from "./sections/About";
import CaseEvaluation from "./sections/CaseEvaluation";
import Process from "./sections/Process";
import FAQ from "./sections/FAQ";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
      <main>
        <Hero />
        <Services />
        <About />
        <CaseEvaluation />
        <Process />
        <FAQ />
      </main>
  );
}
