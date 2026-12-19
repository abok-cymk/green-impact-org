import { useEffect } from "react"
import { loadTawk } from "@/lib/tawk"

export function TawkIntegration() {
  useEffect(() => {
    const start = () => { void loadTawk().catch(() => {}) }
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 10000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(start, 5000)
    return () => window.clearTimeout(id)
  }, [])
  return null
}

