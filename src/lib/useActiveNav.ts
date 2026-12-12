import { useEffect, useState } from "react"
import { useLocation } from "react-router-dom"

const ids = [
  "mission-vision",
  "problem",
  "solution",
  "impact",
  "community",
  "awards",
  "donate",
]

export function useActiveNav() {
  const { pathname } = useLocation()
  const [section, setSection] = useState("")

  useEffect(() => {
    if (pathname !== "/") return
    const update = () => {
      let current = ""
      let closest = -Infinity
      for (const id of ids) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= 140 && top > closest) {
          current = id
          closest = top
        }
      }
      setSection(current)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [pathname])

  if (pathname !== "/") return pathname
  return section ? `/#${section}` : ""
}
