import { useLayoutEffect, useRef } from "react"
import { useLocation } from "react-router-dom"

const HEADER_OFFSET = 80
const TARGET_WAIT_MS = 2000

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const location = useLocation()
  const previousLocation = useRef<{
    pathname: string
    signature: string
  } | null>(null)

  useLayoutEffect(() => {
    const signature = `${location.key}:${location.pathname}:${location.hash}`
    const previous = previousLocation.current
    const isInitialLocation = previous === null
    const isRepeatedSetup = previous?.signature === signature
    const isRouteEntry =
      previous !== null && previous.pathname !== location.pathname
    previousLocation.current = { pathname: location.pathname, signature }

    if (!location.hash) {
      // A same-page home/logo navigation from a section should return to top.
      if (!isInitialLocation && !isRouteEntry) {
        window.scrollTo({ top: 0, behavior: "instant" })
      }
      return
    }

    let id = location.hash.slice(1)
    try {
      id = decodeURIComponent(id)
    } catch {
      // Keep the literal hash when it contains malformed percent encoding.
    }

    const behavior: ScrollBehavior =
      isInitialLocation || isRouteEntry || isRepeatedSetup
        ? "instant"
        : "smooth"
    const startedAt = performance.now()
    let frame = 0
    let hasScrolled = false

    const stopWaiting = () => {
      observer.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
    }

    const scrollWhenReady = () => {
      if (hasScrolled) return true
      const target = document.getElementById(id)
      if (!target) return false

      hasScrolled = true
      const top =
        target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
      window.scrollTo({ top: Math.max(0, top), behavior })
      return true
    }

    if (scrollWhenReady()) return

    const observer = new MutationObserver(() => {
      if (scrollWhenReady()) stopWaiting()
    })
    observer.observe(document.body, { childList: true, subtree: true })

    const retryUntilReady = () => {
      if (scrollWhenReady()) {
        stopWaiting()
        return
      }

      if (performance.now() - startedAt >= TARGET_WAIT_MS) {
        stopWaiting()
        return
      }

      frame = window.requestAnimationFrame(retryUntilReady)
    }

    frame = window.requestAnimationFrame(retryUntilReady)
    return stopWaiting
  }, [location.hash, location.key, location.pathname])

  return <>{children}</>
}
