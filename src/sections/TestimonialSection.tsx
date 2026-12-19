import { lazy, Suspense, useState } from "react"
import { MessageCircle } from "lucide-react"
import useSWR from "swr"
import { TestimonialsCarousel, type Testimonial } from "@/components/ui/TestimonialsCarousel"

// The interview (and the Turnstile script it loads) is only fetched when someone opens it.
const TestimonialInterview = lazy(() => import("@/components/ui/TestimonialInterview"))

type Payload = { count: number; items: Testimonial[] }

const fetcher = async (url: string): Promise<Payload> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error("Could not load testimonials")
  return res.json()
}

export default function TestimonialSection() {
  const [open, setOpen] = useState(false)
  const { data, isLoading } = useSWR("/api/testimonials", fetcher, {
    revalidateOnFocus: true,
    refreshInterval: 30000,
  })
  const items = data?.items ?? []

  return (
    <section
      id="founder"
      aria-labelledby="testimonials-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6"
    >
      <div className="mx-auto max-w-2xl text-center">
        <h2
          id="testimonials-heading"
          className="text-3xl font-semibold tracking-tight text-slate-900"
        >
          Voices from our community
        </h2>
        {!!data?.count && (
          <p className="mt-2 text-sm font-medium text-brand-green">
            {data.count} verified community {data.count === 1 ? "voice" : "voices"}
          </p>
        )}
        <p className="mt-3 text-slate-600">
          Worked with us, supported us, or seen the forest garden for yourself?
          Tell us in your own words.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-lime"
        >
          <MessageCircle className="h-4 w-4" />
          Share your story
        </button>
      </div>

      {isLoading && (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-slate-100 motion-safe:animate-pulse" />
          ))}
        </div>
      )}

      {items.length > 0 && <TestimonialsCarousel items={items} />}

      {open && (
        <Suspense fallback={null}>
          <TestimonialInterview onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </section>
  )
}
