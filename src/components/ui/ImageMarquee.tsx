import { AppImage } from './AppImage';

type Img = { src: string; alt: string };

interface ImageMarqueeProps {
  row1: Img[];
  row2: Img[];
  row3: Img[];
}

const css = `
@keyframes vm-up { to { transform: translateY(-50%); } }
@keyframes vm-down { from { transform: translateY(-50%); } to { transform: translateY(0); } }
.vm-up { animation: vm-up 50s linear infinite; }
.vm-down { animation: vm-down 60s linear infinite; }
.vm-col:hover .vm-up, .vm-col:hover .vm-down { animation-play-state: paused; }
.vm-col:hover { cursor: default; }
@media (prefers-reduced-motion: reduce) { .vm-up, .vm-down { animation: none; } }
`;

function Column({
  images,
  direction,
  className = '',
}: {
  images: Img[];
  direction: 'up' | 'down';
  className?: string;
}) {
  // The second copy makes the loop seamless. Screen readers skip it.
  const copies = [0, 1];

  return (
    <div className={`vm-col min-w-0 flex-1 ${className}`}>
      {/* pb matches the gap so the loop point has no jump */}
      <div className={`flex flex-col gap-4 pb-4 md:gap-6 md:pb-6 ${direction === 'up' ? 'vm-up' : 'vm-down'}`}>
        {copies.flatMap((copy) =>
          images.map((img, i) => {
            const tall = i % 2 === 0;
            return (
              <div
                key={`${copy}-${i}`}
                aria-hidden={copy === 1 ? true : undefined}
                className={`w-full shrink-0 overflow-hidden rounded-2xl border border-slate-100 shadow-lg ${
                  tall ? 'aspect-4/5' : 'aspect-square'
                }`}
              >
                <AppImage
                  src={img.src}
                  alt={copy === 1 ? '' : img.alt}
                  className="h-full w-full object-cover"
                  transformation={tall ? 'w-400,h-500,c-fill' : 'w-400,h-400,c-fill'}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function ImageMarquee({ row1, row2, row3 }: ImageMarqueeProps) {
  return (
    <div className="relative mx-auto max-w-7xl px-6 py-16">
      <style>{css}</style>

      <div className="relative flex h-128 gap-4 overflow-hidden md:h-160 md:gap-6">
        {/* Fade top and bottom */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-linear-to-b from-off-white to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-linear-to-t from-off-white to-transparent" />

        <Column images={row1} direction="up" />
        <Column images={row2} direction="down" className="mt-0" />
        {/* The third column only appears on wider screens */}
        <Column images={row3} direction="up" className="hidden md:block" />
      </div>
    </div>
  );
}