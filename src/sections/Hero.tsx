import { HeroContent } from "./hero/HeroContent"
// import { HeroMobileCarousel } from "./hero/HeroMobileCarousel"
// import { HeroDesktopVideo } from "./hero/HeroDesktopVideo"

export function Hero() {
  return (
    // A plain <section>, so the background runs edge to edge and behind the navbar
    <section className="relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-[url('/hero-pattern.svg')] bg-repeat pt-28 pb-16">
      {/* Soft white glow that calms the pattern behind the text */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.97)_30%,rgba(255,255,255,0.75)_50%,transparent_80%)]"
      />
      {/* White fade so the navbar stays readable before scrolling */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-44 bg-linear-to-b from-white from-55% to-transparent"
      />
      <HeroContent />
    </section>
  )
}