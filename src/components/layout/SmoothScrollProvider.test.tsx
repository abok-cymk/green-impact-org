import { useEffect, useState } from "react"
import { fireEvent, render, waitFor } from "@testing-library/react"
import { Link, MemoryRouter, Route, Routes } from "react-router-dom"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { SmoothScrollProvider } from "./SmoothScrollProvider"

function DelayedTarget() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 25)
    return () => window.clearTimeout(timer)
  }, [])

  return ready ? <div id="lazy-target" /> : null
}

function ScrollHarness() {
  return (
    <MemoryRouter initialEntries={["/"]}>
      <SmoothScrollProvider>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Link to="/#eager-target">Eager section</Link>
                <Link to="/#lazy-target">Lazy section</Link>
                <div id="eager-target" />
                <DelayedTarget />
              </>
            }
          />
          <Route
            path="/our_team"
            element={<Link to="/#eager-target">Back to section</Link>}
          />
        </Routes>
      </SmoothScrollProvider>
    </MemoryRouter>
  )
}

let scrollToSpy: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  scrollToSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("SmoothScrollProvider", () => {
  it("smoothly scrolls to an eager section on the current route", async () => {
    const { getByRole } = render(<ScrollHarness />)

    fireEvent.click(getByRole("link", { name: "Eager section" }))

    await waitFor(() => {
      expect(scrollToSpy).toHaveBeenCalledWith({
        top: 0,
        behavior: "smooth",
      })
    })
  })

  it("waits for a lazy section to mount before scrolling", async () => {
    const { getByRole } = render(<ScrollHarness />)

    fireEvent.click(getByRole("link", { name: "Lazy section" }))

    await waitFor(() => {
      expect(scrollToSpy).toHaveBeenCalledWith({
        top: 0,
        behavior: "smooth",
      })
    })
  })

  it("positions a section instantly when entering home from another route", async () => {
    const { getByRole } = render(
      <MemoryRouter initialEntries={["/our_team"]}>
        <SmoothScrollProvider>
          <Routes>
            <Route
              path="/our_team"
              element={<Link to="/#eager-target">Back to section</Link>}
            />
            <Route path="/" element={<div id="eager-target" />} />
          </Routes>
        </SmoothScrollProvider>
      </MemoryRouter>
    )

    fireEvent.click(getByRole("link", { name: "Back to section" }))

    await waitFor(() => {
      expect(scrollToSpy).toHaveBeenCalledWith({
        top: 0,
        behavior: "instant",
      })
    })
  })
})
