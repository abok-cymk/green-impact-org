import { useEffect, useMemo, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { BadgeCheck, ChevronLeft, ChevronRight } from "lucide-react"
import { AppImage } from "@/components/ui/AppImage"

export type Testimonial = {
  id: string
  headline: string | null
  quote: string
  publicLabel: string
  badgeLabel: string | null
  verification: "ai_verified" | "unverified"
  isFounder?: number
  featured?: number
}

export function TestimonialsCarousel({ items }: { items: Testimonial[] }) {
  const slides = useMemo(() => {
    const copies = items.length > 1 && items.length < 6 ? Math.ceil(6 / items.length) : 1
    return Array.from({ length: copies }, () => items).flat()
  }, [items])
  const [viewport, api] = useEmblaCarousel({
    loop: items.length > 1,
    duration: 28,
    align: "center",
    containScroll: false,
  })
  const [selected, setSelected] = useState(0)

  useEffect(() => {
    if (!api) return
    const update = () => setSelected(api.selectedScrollSnap())
    update()
    api.on("select", update).on("reInit", update)
    return () => { api.off("select", update).off("reInit", update) }
  }, [api])

  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const scroll = (direction: "prev" | "next") => {
    if (direction === "prev") api?.scrollPrev(reducedMotion())
    else api?.scrollNext(reducedMotion())
  }
  const goTo = (index: number) => {
    if (!api || !items.length) return
    const current = api.selectedScrollSnap()
    const total = slides.length
    const candidates = slides.map((_, position) => position).filter((position) => position % items.length === index)
    const distance = (position: number) => {
      const direct = Math.abs(position - current)
      return Math.min(direct, total - direct)
    }
    const nearest = candidates.reduce((best, position) => distance(position) < distance(best) ? position : best)
    api.scrollTo(nearest, reducedMotion())
  }

  return (
    <div
      className="mt-10"
      role="region"
      aria-roledescription="carousel"
      aria-label="Community testimonials"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault()
          scroll(event.key === "ArrowLeft" ? "prev" : "next")
        }
      }}
    >
      <div className="relative">
        <div className="overflow-hidden" ref={viewport}>
          <div className="flex touch-pan-y">
            {slides.map((item, index) => {
              const active = index === selected
              return (
                <div
                  key={`${item.id}-${index}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index % items.length + 1} of ${items.length}`}
                  aria-hidden={!active}
                  className={`relative min-w-0 shrink-0 basis-[88%] px-2 py-4 sm:basis-[68%] md:basis-[56%] md:px-3 lg:basis-[48%] ${active ? "z-20" : "z-10 pointer-events-none"}`}
                >
                  <article className={`flex h-full min-h-64 flex-col overflow-hidden rounded-2xl border bg-white text-slate-900 transition-all duration-500 ease-out motion-reduce:transition-none dark:bg-zinc-900 dark:text-zinc-100 ${active
                    ? "scale-100 border-slate-200 shadow-lg dark:border-zinc-700"
                    : "scale-[0.94] border-slate-200 shadow-sm dark:border-zinc-700"}`}>
                    <div className={`flex h-full flex-1 flex-col p-6 transition-opacity duration-500 ease-out motion-reduce:transition-none sm:p-8 ${active ? "opacity-100" : "opacity-45"}`}>
                      <div className="flex items-center gap-4">
                        {item.isFounder === 1
                          ? <AppImage src="images/ambrose.jpeg" alt="" className="h-14 w-14 shrink-0 rounded-full object-cover" transformation="w-120,h-120,c-fill" />
                          : <img className="h-14 w-14 shrink-0 rounded-full object-cover" alt=""
                              src={`/api/avatar?v=1&id=${encodeURIComponent(item.id)}`} />}
                        <span className="font-semibold">{item.publicLabel}</span>
                      </div>
                      {item.headline && <h3 className="mt-4 text-xl font-semibold">{item.headline}</h3>}
                      <blockquote className="mt-3 flex-1 text-slate-700 dark:text-zinc-300">{item.quote}</blockquote>
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                        <span className="rounded-full bg-brand-green/10 px-3 py-1 text-xs font-medium text-brand-green">
                          {item.badgeLabel ?? "Community"}
                        </span>
                        {item.verification === "ai_verified" && (
                          <span className="inline-flex items-center gap-1 text-brand-green" title="Verified testimonial">
                            <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                            <span className="sr-only">Verified testimonial</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </div>
              )
            })}
          </div>
        </div>
        {items.length > 1 && <>
          <button type="button" aria-label="Previous testimonial" onClick={() => scroll("prev")}
            className="absolute top-1/2 left-1 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-900 shadow-md sm:left-[8%]">
            <ChevronLeft />
          </button>
          <button type="button" aria-label="Next testimonial" onClick={() => scroll("next")}
            className="absolute top-1/2 right-1 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-900 shadow-md sm:right-[8%]">
            <ChevronRight />
          </button>
        </>}
      </div>
      {items.length > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {items.map((item, index) => {
            const active = selected % items.length === index
            return <button key={item.id} type="button" aria-label={`Go to testimonial ${index + 1}`}
              aria-current={active ? "true" : undefined} onClick={() => goTo(index)}
              className={`h-2.5 rounded-full transition-all duration-500 motion-reduce:transition-none ${active ? "w-7 bg-brand-green" : "w-2.5 bg-slate-300"}`} />
          })}
        </div>
      )}
    </div>
  )
}
