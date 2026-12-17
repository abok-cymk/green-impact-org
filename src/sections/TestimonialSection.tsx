import { lazy, Suspense, useState } from "react"
import { BadgeCheck, MessageCircle } from "lucide-react"
import useSWR from "swr"

// The interview (and the Turnstile script it loads) is only fetched when someone opens it.
const TestimonialInterview = lazy(() => import("@/components/ui/TestimonialInterview"))

type Testimonial = {
  id: string
  headline: string | null
  quote: string
  publicLabel: string
  badgeLabel: string | null
  verification: "ai_verified" | "unverified"
}
type Payload = { count: number; items: Testimonial[] }

const fetcher = async (url: string): Promise<Payload> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error("Could not load testimonials")
  return res.json()
}

export default function TestimonialSection() {
  const [open, setOpen] = useState(false)
  const { data, isLoading } = useSWR("/api/testimonials", fetcher, {
    revalidateOnFocus: false,
  })
  const items = data?.items ?? []

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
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

      {items.length > 0 && (
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => (
            <li
              key={t.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              {t.headline && (
                <h3 className="font-semibold text-slate-900">{t.headline}</h3>
              )}
              <blockquote className="mt-2 flex-1 text-sm leading-relaxed text-slate-700">
                {t.quote}
              </blockquote>
              <footer className="mt-4 space-y-2">
                <p className="text-sm font-medium text-slate-900">{t.publicLabel}</p>
                {t.verification === "ai_verified" && t.badgeLabel && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-green/10 px-2.5 py-1 text-xs font-medium text-brand-green">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified {t.badgeLabel}
                  </span>
                )}
              </footer>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <Suspense fallback={null}>
          <TestimonialInterview onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </section>
  )
}