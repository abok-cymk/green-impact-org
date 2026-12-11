import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { AppImage } from "../ui/AppImage"
import { Link, useNavigate } from "react-router-dom"
import { useActiveNav } from "@/lib/useActiveNav"
import ChristmasLogo from "../ui/ChristmasLogo"

const navLinks = [
  { name: "Mission & Vision", href: "/#mission-vision" },
  { name: "Problem", href: "/#problem" },
  { name: "Solution", href: "/#solution" },
  { name: "Impact", href: "/#impact" },
  { name: "Community", href: "/#community" },
  { name: "Awards", href: "/#awards" },
  { name: "Our Team", href: "/our_team" },
]

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const pendingMobileNavigation = useRef<string | null>(null)
  const navigate = useNavigate()
  const active = useActiveNav()

  const handleMobileExitComplete = () => {
    const destination = pendingMobileNavigation.current
    if (!destination) return
    pendingMobileNavigation.current = null
    navigate(destination)
  }

  const closeMenuAndNavigate = (
    event: React.MouseEvent<HTMLAnchorElement>,
    destination: string
  ) => {
    event.preventDefault()
    pendingMobileNavigation.current = destination
    setIsMobileOpen(false)
  }

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    if (!isMobileOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileOpen(false)
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isMobileOpen])

  return (
    <>
      <AnimatePresence>
        {isMobileOpen && (
          <motion.button
            key="mobile-menu-backdrop"
            type="button"
            aria-label="Close navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 z-40 m-0 border-0 bg-black/20 p-0 backdrop-blur-[1px] lg:hidden"
          />
        )}
      </AnimatePresence>

      <header
        className={cn(
          "fixed top-0 right-0 left-0 z-50 transition-all duration-300",
          isScrolled
            ? "border-b border-slate-200/50 bg-white/80 py-4 backdrop-blur-md"
            : "bg-transparent py-6"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          {/* Logo */}
          <ChristmasLogo>
            <Link
              to="/"
              onClick={(event) => {
                if (isMobileOpen) closeMenuAndNavigate(event, "/")
              }}
              className="group flex items-center gap-2"
            >
              {/* <div className="h-8 w-8 rounded-full bg-brand-green flex items-center justify-center text-white font-bold text-sm">
            GII
          </div>
          <span className={cn(
            "font-bold text-lg tracking-tight transition-colors",
            isScrolled ? "text-slate-900" : "text-slate-900" 
          )}>
            Green Impact
          </span> */}
              <AppImage
                src="images/logo.png"
                alt="Green Impact Innovators"
                className="w-40 rounded-none bg-none mix-blend-multiply"
              />
            </Link>
          </ChristmasLogo>
          {/* Desktop Nav */}
          <motion.nav layoutRoot className="hidden items-center gap-2 lg:flex">
            {navLinks.map((link) => {
              const isActive = active === link.href
              return (
                <Link
                  key={link.name}
                  to={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "text-brand-green"
                      : "text-slate-600 hover:text-brand-green"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full border border-brand-green/20 bg-brand-green/10"
                    />
                  )}
                  <span className="relative">{link.name}</span>
                </Link>
              )
            })}
            <Link
              to="/#support"
              className={cn(
                "ml-3 rounded-full bg-brand-green px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-lime",
                active === "/#support" && "ring-4 ring-brand-green/20"
              )}
            >
              Support Us
            </Link>
          </motion.nav>

          {/* Mobile Toggle */}
          <button
            className="p-2 text-slate-900 lg:hidden"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            aria-label="Toggle menu"
          >
            {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence onExitComplete={handleMobileExitComplete}>
          {isMobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-b border-slate-200 bg-white lg:hidden"
            >
              <div className="flex flex-col gap-4 px-6 py-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={(event) => closeMenuAndNavigate(event, link.href)}
                    className={cn(
                      "rounded-full px-4 py-2 text-base font-medium",
                      active === link.href
                        ? "bg-brand-green/10 text-brand-green"
                        : "text-slate-700"
                    )}
                  >
                    {link.name}
                  </Link>
                ))}
                <Link
                  to="/#support"
                  onClick={(event) => closeMenuAndNavigate(event, "/#support")}
                  aria-current={active === "/#support" ? "location" : undefined}
                  className="inline-flex items-center justify-center rounded-full bg-brand-green px-5 py-3 text-center text-base font-medium text-white"
                >
                  Support Us
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  )
}
