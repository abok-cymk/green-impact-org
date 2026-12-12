import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import { heroContent } from "@/data/content"

export function HeroContent() {
  return (
    <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center space-y-6 px-6 text-center">
      {/* <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center rounded-full border border-brand-green/20 bg-emerald-100 px-3 py-1 text-sm font-medium text-brand-green"
      >
        <span className="mr-2 flex h-2 w-2 rounded-full bg-brand-green"></span>
        empower.act.impact
      </motion.div> */}

      {/* H1 is critical for LCP - rendered immediately without motion delay */}
      <h1 className="font-display text-3xl leading-[1.1] font-bold tracking-tight text-slate-900 md:text-6xl">
        {heroContent.headline}
      </h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="max-w-xl text-lg text-slate-700"
      >
        {heroContent.subheadline}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="flex flex-wrap justify-center gap-4 pt-4"
      >
        <Link
          to="/#impact"
          className="inline-flex items-center justify-center rounded-md bg-brand-green px-6 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-lime"
        >
          Explore impact <ArrowRight className="ml-2 h-4 w-4" />
        </Link>

        <Link
          to="/#mission-vision"
          className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-900 shadow-sm transition-colors hover:bg-slate-50"
        >
          Our mission
        </Link>
      </motion.div>
    </div>
  )
}
