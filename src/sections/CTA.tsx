import { motion } from "framer-motion"
import { DonationModule } from "@/components/ui/DonationModule"
// import NewsletterForm from "@/components/ui/NewsletterForm"

export function CTA() {
  return (
    <section id="donate" className="mx-auto max-w-6xl text-slate-800 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="flex min-w-0"
      >
        <DonationModule />
      </motion.div>
    </section>
  )
}
