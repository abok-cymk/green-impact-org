import { motion } from 'framer-motion';
import { Section } from '@/components/layout/Section';
import { AppImage } from '@/components/ui/AppImage';
import { Quote } from 'lucide-react';
import { LinkedInPulseIcon } from "@/components/ui/LinkedInPulseIcon";
import TestimonialSection from './TestimonialSection';

export function Founder() {
  const linkedinUrl = "https://www.linkedin.com/in/ambrose-okwach-odima-1929602b9";
  return (
    <Section id="founder">
      <h2 className="sr-only">Meet our founder</h2>
      <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">

        {/* Image Side */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          <div className="group aspect-4/5 relative rounded-2xl overflow-hidden shadow-xl bg-slate-100">
            <AppImage
              src="images/ambrose.jpeg"
              alt="Ambrose Okwach Odima, Founder of Green Impact Innovators"
              className="w-full h-full object-cover"
              transformation="w-600,h-750,c-fill"
            />

            {/* Desktop only: bottom-right corner of the image */}
            <div className="hidden md:block absolute bottom-4 right-4 z-10">
              <LinkedInPulseIcon
                href={linkedinUrl}
                label="Connect with Ambrose Okwach Odima on LinkedIn"
                variant="overlay"
              />
            </div>
          </div>

          {/* Name card: sits under the photo on mobile, overlaps its corner on desktop */}
          <div className="mt-4 md:mt-0 md:absolute md:-bottom-6 md:-left-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-lg">
            <div className="h-10 w-1 rounded-full bg-brand-green" aria-hidden="true" />
            <div>
              <p className="font-bold text-slate-900">
                Ambrose Okwach Odima
                {/* Mobile only: inline after the name */}
                <LinkedInPulseIcon
                  href={linkedinUrl}
                  label="Connect with Ambrose Okwach Odima on LinkedIn"
                  variant="inline"
                  className="md:hidden ml-1.5"
                />
              </p>
              <p className="text-sm text-slate-500">Founder &amp; Lead Educator</p>
            </div>
          </div>

          {/* Decorative accent */}
          <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-brand-gold/20 rounded-full blur-2xl -z-10" />
        </motion.div>

        {/* Text Side */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="space-y-8 md:pb-6"
        >
          <p className="text-brand-green font-semibold uppercase tracking-wider text-sm">
            A Vision Rooted in Action
          </p>

          <blockquote className="space-y-4">
            <Quote className="h-10 w-10 fill-brand-green/20 text-brand-green/30" aria-hidden="true" />
            <p className="font-display text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
              Climate action couldn&apos;t just be a theory—it had to be a meal.
            </p>
          </blockquote>

          <div className="space-y-4 text-slate-600 text-lg leading-relaxed">
            <p>
              I hold a Bachelor&apos;s degree in Horticulture, but my real education happened in the soil of St. Mary&apos;s Nyalenda. When I saw over 300 learners missing lunch daily, I knew we had to act.
            </p>
            <p>
              Green Impact Innovators is our answer: a low-cost, scalable forest garden that feeds bodies, restores our local environment, and teaches the next generation how to survive and thrive in a changing climate.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-brand-green/15 bg-brand-green/5 p-4">
            <span className="font-display text-4xl font-bold text-brand-green">300+</span>
            <span className="text-slate-700">
              learners at St. Mary&apos;s Nyalenda were missing lunch every day.
            </span>
          </div>
        </motion.div>
      </div>
      <TestimonialSection />
    </Section>
  );
}