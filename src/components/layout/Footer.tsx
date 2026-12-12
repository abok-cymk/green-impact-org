import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { SocialMediaPlatform } from "@/components/ui/SocialMediaPlatform";
import { socialPlatforms } from "@/data/social";

const WORDMARK = "GREENIMPACTINNOVATORS";
const ANIMATED = 3; // how many letters at the end get the one-time animation

export function Footer() {
  const { pathname } = useLocation();
  // The /support page already shows every social account as a card
  const showSocials = !pathname.startsWith("/support");

  const reduceMotion = useReducedMotion();
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wordmarkRef, { once: true, amount: 0.7 });

  const still = WORDMARK.slice(0, -ANIMATED);
  const dropping = WORDMARK.slice(-ANIMATED).split("");

  return (
    <footer className="border-t border-slate-100 px-6 pt-12 pb-8 text-slate-800">
      <div className="mx-auto max-w-7xl">
        {/* Big wordmark: sized to fill the full width at any screen size */}
        <div ref={wordmarkRef} className="@container w-full">
          <span
            aria-hidden="true"
            role="presentation"
            translate="no"
            className="block w-full whitespace-nowrap font-sans text-[7.9cqw] leading-none font-black tracking-[-0.07em] text-brand-green"
          >
            {still}
            {dropping.map((letter, i) => (
              <motion.span
                key={i}
                className="inline-block"
                initial={reduceMotion ? false : { y: "-45%", opacity: 0, rotate: -10 }}
                animate={
                  reduceMotion || inView
                    ? { y: 0, opacity: 1, rotate: 0 }
                    : { y: "-45%", opacity: 0, rotate: -10 }
                }
                transition={{
                  type: "spring",
                  stiffness: 240,
                  damping: 12,
                  delay: i * 0.12,
                }}
              >
                {letter}
              </motion.span>
            ))}
          </span>
        </div>

        {/* Everything else sits beneath the wordmark */}
        <div className="mt-8 flex flex-col gap-6 border-t border-slate-200 pt-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-start gap-3">
            <a
              href="mailto:info@greenimpactinnovators.works"
              className="text-sm font-medium text-slate-700 transition-colors hover:text-emerald-600"
              aria-label="Email Green Impact Innovators"
            >
              info@greenimpactinnovators.works
            </a>

            {showSocials && (
              <nav
                className="flex flex-wrap items-center gap-4"
                aria-label="Green Impact Innovators social media"
              >
                {socialPlatforms.map((platform) => (
                  <SocialMediaPlatform key={platform.name} platform={platform} />
                ))}
              </nav>
            )}
          </div>

          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Green Impact Innovators. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}