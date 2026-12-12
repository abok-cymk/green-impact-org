import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Section } from '@/components/layout/Section';
import { AppImage } from '@/components/ui/AppImage';
import { awards } from '@/data/awards';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

type Award = (typeof awards)[number];

function AwardImages({ award }: { award: Award }) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(1);
  const [count, setCount] = useState(award.images.length);

  useEffect(() => {
    if (!api) return;
    const update = () => setCurrent(api.selectedScrollSnap() + 1);
    setCount(api.scrollSnapList().length);
    update();
    api.on('select', update);
    return () => {
      api.off('select', update);
    };
  }, [api]);

  const many = count > 1;

  return (
    <div className="relative">
      <Carousel setApi={setApi} className="w-full">
        <CarouselContent>
          {award.images.map((img, i) => (
            <CarouselItem key={i}>
              <div className="aspect-4/3 overflow-hidden rounded-2xl bg-slate-100">
                <AppImage
                  src={img}
                  alt={`${award.title} ceremony ${i + 1}`}
                  className="h-full w-full object-cover"
                  transformation="w-900,h-675,c-fill"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {many && <CarouselPrevious className="left-3 h-9 w-9" />}
        {many && <CarouselNext className="right-3 h-9 w-9" />}
      </Carousel>
      {many && (
        <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
          {current} / {count}
        </span>
      )}
    </div>
  );
}

export function Awards() {
  return (
    <Section id="awards">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <h2 className="mb-4 text-3xl font-bold text-slate-900 md:text-4xl">
          Making Waves Beyond Kisumu
        </h2>
        <p className="text-lg text-slate-600">
          Honored by global institutions and local partners for our climate-smart approach.
        </p>
      </div>

      <div className="space-y-10 md:space-y-14">
        {awards.map((award, index) => {
          const logo = (
            <AppImage
              src={award.logoSrc}
              alt={award.logoLink ? '' : award.orgName}
              className="h-10 w-auto object-contain grayscale transition-all group-hover:grayscale-0"
            />
          );

          return (
            <motion.article
              key={award.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={cn(
                'grid items-center gap-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12 md:gap-10 md:p-6',
                index % 2 === 1 && 'md:[&>*:first-child]:order-2'
              )}
            >
              <div className="md:col-span-7">
                <AwardImages award={award} />
              </div>

              <div className="space-y-4 px-2 pb-2 md:col-span-5 md:px-4">
                <div className="flex flex-wrap items-center gap-3">
                  {award.logoLink ? (
                    <a
                      href={award.logoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${award.orgName}`}
                      className="group"
                    >
                      {logo}
                    </a>
                  ) : (
                    <span className="group">{logo}</span>
                  )}
                  <span className="rounded-full bg-brand-green/10 px-3 py-1 text-xs font-bold tracking-wider text-brand-green uppercase">
                    {award.orgName}
                  </span>
                </div>

                <h3 className="text-2xl leading-tight font-bold text-slate-900">
                  {award.title}
                </h3>
                <p className="leading-relaxed text-slate-600">
                  {award.description}
                </p>

                {award.logoLink && (
                  <a
                    href={award.logoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-green hover:underline"
                  >
                    Visit {award.orgName}
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </Section>
  );
}