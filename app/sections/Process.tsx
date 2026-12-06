"use client";

import { motion } from "framer-motion";
import { useMotionEnabled } from "../hooks/useMotionEnabled";

const steps = [
  {
    title: "Free Consultation",
    description:
      "Reach out by phone or send us a message. We'll listen to your story and give you an honest assessment—no pressure, no obligation.",
  },
  {
    title: "Case Evaluation",
    description:
      "We investigate the facts, gather evidence, and determine the strength of your claim. You'll know exactly where you stand.",
  },
  {
    title: "Build Your Case",
    description:
      "Our team develops a strategic approach tailored to your situation—negotiation, mediation, or litigation if needed.",
  },
  {
    title: "Resolution",
    description:
      "We fight for the best possible outcome. Most cases settle; if yours doesn't, we're fully prepared for trial.",
  },
];

export default function Process() {
  const motionEnabled = useMotionEnabled();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <section className="relative overflow-hidden bg-white py-24" id="process">

      <div className="relative mx-auto max-w-6xl px-5">
        {/* Header */}
        <motion.div
          initial={motionEnabled ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >

          <h2 className="font-serif text-4xl leading-tight tracking-tight text-black md:text-5xl">
            Your path to justice,
            <br />
            step by step.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-black/70">
            We guide you through every stage of the legal process with clarity
            and care. Here's what to expect when you work with us.
          </p>
        </motion.div>

        {/* Steps */}
        <motion.ol
          variants={containerVariants}
          initial={motionEnabled ? "hidden" : false}
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="mx-auto max-w-3xl border-t border-black/15"
        >
          {steps.map((step) => (
            <motion.li
              key={step.title}
              variants={itemVariants}
              className="grid gap-2 border-b border-black/15 py-8 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:gap-10"
            >
              <h3 className="font-serif text-2xl text-black">{step.title}</h3>
              <p className="text-base leading-relaxed text-black/75">{step.description}</p>
            </motion.li>
          ))}
        </motion.ol>

        {/* Bottom CTA */}
        <motion.div
          initial={motionEnabled ? { opacity: 0 } : false}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="mt-16 text-center"
        >
          <a
            href="#contact"
            className="inline-flex items-center rounded-md bg-black px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-black/85"
          >
            Start with a free consultation
          </a>
        </motion.div>
      </div>
    </section>
  );
}
