import { motion } from "framer-motion"
import { AppImage } from "@/components/ui/AppImage"
import type { LucideIcon } from "lucide-react"

interface MissionVisionRowProps {
  eyebrow?: string
  title: string
  description: string
  image: string
  imagePosition: "left" | "right"
  IconComponent: LucideIcon
  placeholderLabel: string
}

export function MissionVisionRow({
  // eyebrow,
  title,
  description,
  image,
  imagePosition,
  IconComponent,
  placeholderLabel,
}: MissionVisionRowProps) {
  const isImageLeft = imagePosition === "left"
  // Each side slides in from the edge it sits on
  const slide = isImageLeft ? -24 : 24

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-center">
      {/* Image Container */}
      <motion.div
        initial={{ opacity: 0, x: slide }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className={`relative order-2 ${
          isImageLeft ? "lg:order-1" : "lg:order-2"
        }`}
      >
        {/* Tilt on phones only; straight on desktop */}
        <div
          className={`relative ${
            isImageLeft ? "-rotate-2" : "rotate-2"
          } lg:rotate-0`}
        >
        {/* Offset frame behind the photo */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 -z-10 translate-y-4 rounded-2xl bg-brand-green/10 ${
            isImageLeft ? "-translate-x-4" : "translate-x-4"
          }`}
        />
        <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl bg-neutral-100 shadow-lg">
          {image && image !== "images/" ? (
            <AppImage
              src={image}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-linear-to-br from-brand-green/5 to-brand-green/10 p-8 text-center">
              <IconComponent className="h-12 w-12 text-brand-green" />
              <span className="mt-4 text-sm font-medium text-brand-green">
                {placeholderLabel}
              </span>
            </div>
          )}
        </div>
        </div>
      </motion.div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, x: -slide }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className={`order-1 flex flex-col justify-center ${
          isImageLeft ? "lg:order-2" : "lg:order-1"
        }`}
      >
        {/* <div className="inline-flex items-center gap-2 rounded-full bg-brand-green/10 px-3 py-1 text-sm font-semibold text-brand-green w-fit">
          <IconComponent className="h-4 w-4" aria-hidden="true" />
          {eyebrow}
        </div> */}
        <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
          {title}
        </h2>
        <p className="mt-6 text-lg leading-8 text-slate-600">{description}</p>
      </motion.div>
    </div>
  )
}