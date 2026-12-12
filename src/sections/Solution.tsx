import { motion } from "framer-motion"
import { Section } from "@/components/layout/Section"
// import { Sprout } from 'lucide-react';
import { solutionPillars } from "@/data/content"

export function Solution() {
  return (
    <Section
      id="solution"
      className="overflow-hidden bg-linear-to-b from-slate-50/50 to-white py-20"
    >
      <div className="mx-auto max-w-6xl">
        {/* Container styled with precise desktop grid layout extracted from Front End Mentor challenge reference */}
        <div className="relative flex flex-col items-start gap-8 lg:grid lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Heading & Description */}
          <div className="flex flex-col gap-6 text-center lg:sticky lg:top-28 lg:col-span-5 lg:col-start-1 lg:text-start">
            {/* <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold tracking-wide uppercase mx-auto lg:mx-0 w-fit">
              <Sprout className="w-3.5 h-3.5" /> Our Core Approach
            </div> */}
            <h2
              className="inline-block bg-cover bg-clip-text bg-center text-4xl font-extrabold tracking-tight text-transparent md:text-5xl"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(27,77,46,0.75), rgba(27,77,46,0.75)), url('/nderma.jpg')",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              The Forest Garden Approach
            </h2>
            <p className="text-base leading-relaxed text-slate-600 sm:text-base">
              A low-cost, highly scalable model that seamlessly integrates
              climate-smart agriculture, environmental restoration, waste
              upcycling, and youth leadership to transform schools into hubs of
              resilience.
            </p>
          </div>

          {/* Right Column: Explicit Desktop Grid Placement matching LimitsSection.jsx reference */}
          <div className="flex w-full flex-col gap-4 sm:flex-row sm:flex-wrap sm:justify-center lg:contents">
            {solutionPillars.map((pillar, index) => {
              const Icon = pillar.icon

              // Exact grid positioning matching the 5-item staggered layout from LimitsSection reference
              const gridPositions = [
                "lg:col-start-8 lg:col-end-12 lg:row-start-1", // 1. Climate-Smart Food Production
                "lg:col-start-5 lg:col-end-9 lg:row-start-2", // 2. Tree Growing & Restoration
                "lg:col-start-9 lg:col-end-13 lg:row-start-2", // 3. Waste Management & Eco Art
                "lg:col-start-3 lg:col-end-7 lg:row-start-3", // 4. Youth Climate Leadership
                "lg:col-start-7 lg:col-end-11 lg:row-start-3", // 5. Community Resilience
              ]

              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`group flex w-full flex-col justify-between rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-100/80 transition-all duration-300 hover:border-emerald-500/30 hover:shadow-2xl sm:p-8 ${gridPositions[index]}`}
                >
                  <div>
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 shadow-sm transition-colors duration-300 group-hover:bg-emerald-600 group-hover:text-white">
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="mb-3 text-xl font-bold tracking-tight text-slate-900">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                      {pillar.desc}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-slate-50 pt-4 text-xs font-semibold tracking-wider text-emerald-600 uppercase">
                    <span>Pillar 0{index + 1}</span>
                    <span className="h-px w-8 bg-emerald-200 transition-all duration-300 group-hover:w-12"></span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </Section>
  )
}
