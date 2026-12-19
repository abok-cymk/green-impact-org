import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom"
import { Navbar } from "@/components/layout/Navbar"
import { Hero } from "@/sections/Hero"
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider"
import { ImageMarquee } from "@/components/ui/ImageMarquee"
import { Footer } from "@/components/layout/Footer"
import MissionVision from "@/sections/MissionVision"
import { missionVision } from "@/data/mission-vision"
import { marqueeRow1, marqueeRow2, marqueeRow3 } from "@/data/marquees"
import { Skeleton } from "@/components/ui/skeleton"
import NewsletterForm from "./components/ui/NewsletterForm"
import { TawkIntegration } from "@/components/ui/TawkIntegration"

// Lazy loaded below-the-fold sections for optimal Vite bundling and FCP
const Problem = lazy(() =>
  import("@/sections/Problem").then((m) => ({ default: m.Problem }))
)
const Solution = lazy(() =>
  import("@/sections/Solution").then((m) => ({ default: m.Solution }))
)
const Impact = lazy(() =>
  import("@/sections/Impact").then((m) => ({ default: m.Impact }))
)
const Community = lazy(() =>
  import("@/sections/Community").then((m) => ({ default: m.Community }))
)
const Awards = lazy(() =>
  import("@/sections/Awards").then((m) => ({ default: m.Awards }))
)
const TestimonialSection = lazy(() =>
  import("@/sections/TestimonialSection")
)
const CTA = lazy(() =>
  import("@/sections/CTA").then((m) => ({ default: m.CTA }))
)

function SectionFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-4 px-6 py-24">
      <Skeleton className="mx-auto h-10 w-1/3 rounded-lg" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  )
}

const OurTeam = lazy(() => import("@/pages/OurTeam"))
const Contact = lazy(() => import("@/pages/Contact"))
const Support = lazy(() => import("@/pages/Support"))
const Stories = lazy(() => import("@/pages/Stories"))
const ChatWidget = lazy(() => import("@/components/ui/ChatWidget"))

function Home() {
  return (
    <>
      <Hero />
      <MissionVision
        vision={missionVision.vision}
        mission={missionVision.mission}
      />
      <Suspense fallback={<SectionFallback />}>
        <Problem />
        <Solution />
        <Impact />
        <CTA />
        <ImageMarquee
          row1={marqueeRow1}
          row2={marqueeRow2}
          row3={marqueeRow3}
        />
        <Community />
        <Awards />
        <TestimonialSection />
        <NewsletterForm />
      </Suspense>
    </>
  )
}

function AnimatedPage({
  children,
  reducedMotion,
}: {
  children: React.ReactNode
  reducedMotion: boolean
}) {
  const location = useLocation()
  const [isReady, setIsReady] = useState(() => !location.hash)

  // Keep hash destinations hidden until an eager or lazy target exists and
  // the scroll coordinator has had a chance to position the page.
  useLayoutEffect(() => {
    let observer: MutationObserver | undefined
    let timeout = 0
    let frame = 0
    const stopWaiting = () => {
      observer?.disconnect()
      window.clearTimeout(timeout)
      if (frame) window.cancelAnimationFrame(frame)
    }

    if (!location.hash) {
      frame = window.requestAnimationFrame(() => setIsReady(true))
      return stopWaiting
    }

    let id = location.hash.slice(1)
    try {
      id = decodeURIComponent(id)
    } catch {
      // Keep the literal hash when it contains malformed percent encoding.
    }

    timeout = window.setTimeout(() => {
      setIsReady(true)
      stopWaiting()
    }, 2000)
    const reveal = () => {
      setIsReady(true)
      stopWaiting()
    }

    if (document.getElementById(id)) {
      frame = window.requestAnimationFrame(reveal)
    } else {
      observer = new MutationObserver(() => {
        if (!document.getElementById(id)) return
        frame = window.requestAnimationFrame(reveal)
      })
      observer.observe(document.body, { childList: true, subtree: true })
    }

    return stopWaiting
  }, [location.hash])

  return (
    <motion.div
      initial={{
        opacity: isReady && reducedMotion ? 1 : 0,
        y: reducedMotion ? 0 : 6,
      }}
      animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
      exit={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
      transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  )
}

function RoutedPages() {
  const location = useLocation()
  const prefersReducedMotion = Boolean(useReducedMotion())
  const latestLocation = useRef(location)

  useLayoutEffect(() => {
    latestLocation.current = location
  }, [location])

  const handleExitComplete = () => {
    if (!latestLocation.current.hash) {
      window.scrollTo({ top: 0, behavior: "instant" })
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50/10 to-white">
      <Navbar />
      <main>
        <AnimatePresence mode="wait" onExitComplete={handleExitComplete}>
          <Routes location={location} key={location.pathname}>
            <Route
              path="/our_team"
              element={
                <AnimatedPage reducedMotion={prefersReducedMotion}>
                  <Suspense fallback={<SectionFallback />}>
                    <OurTeam />
                  </Suspense>
                </AnimatedPage>
              }
            />
            <Route
              path="/contact"
              element={
                <AnimatedPage reducedMotion={prefersReducedMotion}>
                  <Suspense fallback={<SectionFallback />}>
                    <Contact />
                  </Suspense>
                </AnimatedPage>
              }
            />
            <Route
              path="/support"
              element={
                <AnimatedPage reducedMotion={prefersReducedMotion}>
                  <Suspense fallback={<SectionFallback />}>
                    <Support />
                  </Suspense>
                </AnimatedPage>
              }
            />
            <Route
              path="/stories"
              element={
                <AnimatedPage reducedMotion={prefersReducedMotion}>
                  <Suspense fallback={<SectionFallback />}>
                    <Stories />
                  </Suspense>
                </AnimatedPage>
              }
            />
            <Route
              path="*"
              element={
                <AnimatedPage reducedMotion={prefersReducedMotion}>
                  <Home />
                </AnimatedPage>
              }
            />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
      <TawkIntegration />
      <Suspense fallback={null}><ChatWidget /></Suspense>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <SmoothScrollProvider>
        <RoutedPages />
      </SmoothScrollProvider>
    </BrowserRouter>
  )
}

export default App
