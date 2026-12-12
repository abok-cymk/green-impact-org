import { useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Section } from '@/components/layout/Section';
import { AppImage } from '@/components/ui/AppImage';
import { Users } from 'lucide-react';

// Replace these with your actual ImageKit paths for the 5 community images
const communityImages = [
  { src: 'images/community-01.webp', alt: 'Community members planting trees together' },
  { src: 'images/community-students.webp', alt: 'Students participating in tree watering' },
  { src: 'images/community-03.webp', alt: 'Local farmers learning climate-smart agriculture' },
  { src: 'images/community-02.webp', alt: 'Community gathering around the forest garden' },
  { src: 'images/community-student-01.webp', alt: 'Youth leaders presenting their eco-art' },
];

// How each photo sits in the mobile stack, from the front card (0) to the back (4)
const stack = [
  { rotate: 0, y: 0, scale: 1 },
  { rotate: -4, y: 12, scale: 0.96 },
  { rotate: 3.5, y: 22, scale: 0.92 },
  { rotate: -6, y: 32, scale: 0.88 },
  { rotate: 5, y: 42, scale: 0.84 },
];

export function Community() {
  // Photo order for the mobile stack. Tapping the front photo sends it to the back.
  const [order, setOrder] = useState(() => communityImages.map((_, i) => i));
  const showNext = () => setOrder(([first, ...rest]) => [...rest, first]);

  return (
    <Section id="community">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 text-brand-green mb-4">
          <Users className="h-5 w-5" />
          <span className="text-sm font-semibold uppercase tracking-wider">Community Engagement</span>
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
          Rooted in the Community
        </h2>
        <p className="text-slate-600 text-lg">
          Our forest garden isn't just a school project; it's a community movement. From cleanup drives to shared harvests, we grow together.
        </p>
      </div>

      {/* Bento Grid Layout for 5 Images */}
      {/* Mobile: a stack of overlapping photos. Desktop: the bento grid. */}
      <div className="relative h-[24rem] md:h-auto md:grid md:grid-cols-3 md:gap-4 md:auto-rows-60">
        {communityImages.map((img, index) => {
          // First image spans 2 columns and 2 rows on medium+ screens
          const isHero = index === 0;
          const rank = order.indexOf(index);
          const pose = stack[rank];

          return (
            <motion.div
              key={img.src}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              style={
                {
                  '--r': `${pose.rotate}deg`,
                  '--y': `${pose.y}px`,
                  '--s': pose.scale,
                  '--z': 10 - rank,
                } as CSSProperties
              }
              className={`
                md:relative max-md:absolute max-md:inset-x-3 max-md:top-0 max-md:h-[19rem] max-md:[z-index:var(--z)]
                ${isHero ? 'md:col-span-2 md:row-span-2' : 'md:col-span-1 md:row-span-1'}
              `}
            >
              <div className="group relative h-full w-full overflow-hidden rounded-2xl border border-slate-100 shadow-sm max-md:shadow-lg max-md:[transform:translateY(var(--y))_rotate(var(--r))_scale(var(--s))] max-md:transition-transform max-md:duration-500 motion-reduce:transition-none">
              <AppImage 
                src={img.src} 
                alt={img.alt} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                transformation="w-800,h-600,c-fill"
              />
              
              {/* Subtle dark overlay on hover for premium feel */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />

              {rank === 0 && (
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Show next photo"
                  className="absolute inset-0 z-10 md:hidden"
                />
              )}
              </div>
            </motion.div>
          );
        })}
      </div>
      <p className="mt-4 text-center text-sm text-slate-500 md:hidden">
        Tap the photo to see more
      </p>
    </Section>
  );
}