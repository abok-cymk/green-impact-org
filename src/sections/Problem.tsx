import { motion } from 'framer-motion';
import { Section } from '@/components/layout/Section';
import { problemStats } from '@/data/content';
// import { AlertTriangle } from 'lucide-react';

export function Problem() {
  return (
    <Section id="problem" className="bg-linear-to-b from-slate-50/50 to-white">
      <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {/* <div className="inline-flex items-center gap-2 text-brand-green mb-4 bg-brand-green/10 rounded-full w-fit px-3 py-1">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">The Crisis</span>
          </div> */}
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 leading-tight">
            Climate change is turning hunger into a learning crisis.
          </h2>
          <div className="space-y-4 text-lg text-slate-700 leading-relaxed">
            <p>
              In Kisumu County, <strong className="font-semibold text-slate-900">over 300 learners</strong> at
              St. Mary&apos;s Nyalenda miss lunch daily.
            </p>
            <p>
              According to the FAO (2023),{' '}
              <strong className="font-semibold text-slate-900">63% of Kenyans</strong> face moderate to severe
              food insecurity.
            </p>
            <p>
              Hunger is the hidden reason many learners are falling behind, and climate change is making it worse.
            </p>
          </div>
        </motion.div>

        <div className="grid gap-4">
          {problemStats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              className="flex items-center gap-5 rounded-2xl border border-slate-200 border-l-4 border-l-brand-green bg-white p-5 shadow-sm md:p-6"
            >
              <div className="font-display text-4xl md:text-5xl font-bold text-brand-green shrink-0">
                {stat.value}
              </div>
              <div className="text-slate-700">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}