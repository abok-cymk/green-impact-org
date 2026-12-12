import { ArrowUpRight } from "lucide-react"
import { socialPlatforms } from "@/data/social"

export default function Support() {
  return (
    <section className="mx-auto max-w-7xl px-6 pt-36 pb-20 md:pb-28">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-slate-900 md:text-5xl">
          Join the conversation
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Follow our work, share ideas and connect with our community.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {socialPlatforms.map((platform) => (
          <a
            key={platform.name}
            href={platform.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-40 items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-green/30 hover:shadow-md"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-green/5">
              <img
                src={platform.icon}
                alt=""
                aria-hidden="true"
                className="h-8 w-8 object-contain"
              />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-3">
              <span className="text-lg font-semibold text-slate-900">
                {platform.name}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-green">
                Visit <ArrowUpRight size={16} aria-hidden="true" />
              </span>
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}
