import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { Section } from '@/components/layout/Section';
import { impactNumbers } from '@/data/content';

// Counts up to numbers like "300+", "1,200" or "63%". Anything else is shown as written.
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduceMotion = useReducedMotion();

  const match = value.match(/^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  const canAnimate = Boolean(match) && !reduceMotion;
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!match || !canAnimate || !inView) return;
    const [, prefix, number, suffix] = match;
    const target = parseFloat(number.replace(/,/g, ''));
    const decimals = number.includes('.') ? number.split('.')[1].length : 0;
    const grouped = number.includes(',');
    const format = (n: number) =>
      prefix +
      n.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: grouped,
      }) +
      suffix;

    setDisplay(format(0));
    const controls = animate(0, target, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (n) => setDisplay(format(n)),
      onComplete: () => setDisplay(value),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, canAnimate]);

  return (
    <span ref={ref}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="tabular-nums">
        {display}
      </span>
    </span>
  );
}

export function Impact() {
  return (
    <Section id="impact">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
          Real Impact, Real Fast
        </h2>
        <p className="text-slate-600 text-lg">
          From a single school in Kisumu to a model for climate resilience.
        </p>
      </div>

      <div className="rounded-3xl bg-brand-green px-6 py-10 shadow-xl md:px-10 md:py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 md:gap-y-0 md:divide-x md:divide-white/15">
          {impactNumbers.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="px-2 text-center"
            >
              <div className="font-display text-4xl md:text-6xl font-bold text-white mb-2">
                <CountUp value={String(item.value)} />
              </div>
              <div className="text-sm md:text-base font-medium text-white/80">
                {item.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}