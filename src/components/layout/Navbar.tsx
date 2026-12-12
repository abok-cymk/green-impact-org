import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X, ChevronDown, Languages, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { AppImage } from "../ui/AppImage"
import { Link, useNavigate } from "react-router-dom"
import { useActiveNav } from "@/lib/useActiveNav"
import SeasonalLogo from "../ui/SeasonalLogo"

const navItems = [
  {
    name: "About",
    links: [
      { name: "Mission & Vision", href: "/#mission-vision" },
      { name: "Problem", href: "/#problem" },
      { name: "Solution", href: "/#solution" },
    ],
  },
  {
    name: "Our Work",
    links: [
      { name: "Impact", href: "/#impact" },
      { name: "Community", href: "/#community" },
      { name: "Awards", href: "/#awards" },
      { name: "Stories", href: "/stories" },
    ],
  },
  { name: "Our Team", href: "/our_team" },
  {
    name: "Resources",
    links: [
      { name: "Support", href: "/support" },
      { name: "Contact us", href: "/contact" },
    ],
  },
]

const languages = [
  { code: "en", label: "English" },
  { code: "sw", label: "Kiswahili" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "es", label: "Español" },
  { code: "pt", label: "Português" },
  { code: "ar", label: "العربية" },
  { code: "zh-CN", label: "中文 (简体)" },
]

const pill = (isActive: boolean) =>
  cn(
    "relative flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "text-brand-green" : "text-slate-600 hover:text-brand-green"
  )

const ActivePill = () => (
  <motion.span
    layoutId="nav-pill"
    className="absolute inset-0 rounded-full border border-brand-green/20 bg-brand-green/10"
  />
)

const itemClass =
  "flex w-full items-center justify-between gap-4 rounded-xl px-3 py-2 text-left text-sm font-medium whitespace-nowrap hover:bg-brand-green/10"

function Dropdown({
  label,
  isActive = false,
  align = "left",
  triggerClassName,
  children,
}: {
  label: React.ReactNode
  isActive?: boolean
  align?: "left" | "right"
  triggerClassName?: string
  children: (close: () => void) => React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(pill(isActive), triggerClassName)}
      >
        {isActive && <ActivePill />}
        <span className="relative flex items-center gap-1">{label}</span>
        <ChevronDown
          size={14}
          className={cn("relative transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <div
          className={cn(
            "absolute top-full mt-2 min-w-48 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}

// Created once, so the widget survives page changes
const translateNode = document.createElement("div")
translateNode.className = "gtranslate_wrapper"

function LanguageToggle() {
  const ref = useRef<HTMLDivElement>(null)
  // The translator remembers the choice in a cookie such as "/en/fr"
  const [current, setCurrent] = useState(
    () => document.cookie.match(/googtrans=\/[^/;]+\/([^;]+)/)?.[1] ?? "en"
  )

  useEffect(() => {
    ref.current?.appendChild(translateNode)
    if (document.getElementById("gtranslate-script")) return

    Object.assign(window, {
      gtranslateSettings: {
        default_language: "en",
        native_language_names: true,
        languages: ["en", "sw", "fr", "de", "es", "pt", "ar", "zh-CN"],
        wrapper_selector: ".gtranslate_wrapper",
      },
    })
    const script = document.createElement("script")
    script.id = "gtranslate-script"
    script.src = "https://cdn.gtranslate.net/widgets/latest/dropdown.js"
    script.defer = true
    document.body.appendChild(script)
  }, [])

  // Our menu controls the widget's own (hidden) <select>
  const choose = (code: string) => {
    const select = translateNode.querySelector("select")
    const option = Array.from(select?.options ?? []).find(
      (o) => o.value.split("|").pop() === code
    )
    if (!select || !option) return // widget not loaded yet
    select.value = option.value
    select.dispatchEvent(new Event("change"))
    setCurrent(code)
  }

  const selected = languages.find((l) => l.code === current) ?? languages[0]
  const ordered = [selected, ...languages.filter((l) => l !== selected)]

  return (
    <div className="notranslate" translate="no">
      <div ref={ref} className="hidden" />
      <Dropdown
        align="right"
        triggerClassName="border border-slate-200 bg-white"
        label={
          <>
            <Languages size={16} />
            {selected.code.split("-")[0].toUpperCase()}
          </>
        }
      >
        {(close) => (
          <div className="max-h-[60vh] w-56 overflow-y-auto">
            {ordered.map((lang, index) => (
              <button
                key={lang.code}
                type="button"
                lang={lang.code}
                aria-pressed={index === 0}
                onClick={() => {
                  choose(lang.code)
                  close()
                }}
                className={cn(
                  itemClass,
                  index === 0
                    ? "mb-2 bg-brand-green/10 text-brand-green"
                    : "text-slate-700"
                )}
              >
                <span className="flex-1">{lang.label}</span>
                {index === 0 && <Check size={16} />}
                <span className="min-w-10 rounded-md border border-slate-200 px-1.5 py-0.5 text-center text-xs text-slate-500">
                  {lang.code.toUpperCase()}
                </span>
              </button>
            ))}
          </div>
        )}
      </Dropdown>
    </div>
  )
}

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
          <SeasonalLogo>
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
          </SeasonalLogo>
          {/* Desktop Nav */}
          <motion.nav layoutRoot className="hidden items-center gap-2 lg:flex">
            {navItems.map((item) =>
              item.links ? (
                <Dropdown
                  key={item.name}
                  label={item.name}
                  isActive={item.links.some((l) => l.href === active)}
                >
                  {(close) =>
                    item.links.map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        onClick={close}
                        aria-current={active === link.href ? "page" : undefined}
                        className={cn(
                          itemClass,
                          active === link.href
                            ? "text-brand-green"
                            : "text-slate-700"
                        )}
                      >
                        {link.name}
                      </Link>
                    ))
                  }
                </Dropdown>
              ) : (
                <Link
                  key={item.name}
                  to={item.href!}
                  aria-current={active === item.href ? "page" : undefined}
                  className={pill(active === item.href)}
                >
                  {active === item.href && <ActivePill />}
                  <span className="relative">{item.name}</span>
                </Link>
              )
            )}
          </motion.nav>

          <div className="flex items-center gap-2">
            <Link
              to="/#donate"
              className={cn(
                "hidden rounded-full bg-brand-green px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-lime lg:inline-block",
                active === "/#donate" && "ring-4 ring-brand-green/20"
              )}
            >
              Support us
            </Link>
            <LanguageToggle />
            <button
              className="p-2 text-slate-900 lg:hidden"
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              aria-label="Toggle menu"
            >
              {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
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
              <div className="flex max-h-[75vh] flex-col gap-2 overflow-y-auto px-6 py-4">
                {navItems.map((item) => (
                  <div key={item.name} className="flex flex-col gap-1">
                    {item.links && (
                      <p className="px-4 pt-2 text-sm text-slate-400">
                        {item.name}
                      </p>
                    )}
                    {(item.links ?? [{ name: item.name, href: item.href! }]).map(
                      (link) => (
                        <Link
                          key={link.href}
                          to={link.href}
                          onClick={(event) =>
                            closeMenuAndNavigate(event, link.href)
                          }
                          className={cn(
                            "rounded-full px-4 py-2 text-base font-medium",
                            active === link.href
                              ? "bg-brand-green/10 text-brand-green"
                              : "text-slate-700"
                          )}
                        >
                          {link.name}
                        </Link>
                      )
                    )}
                  </div>
                ))}
                <Link
                  to="/#donate"
                  onClick={(event) => closeMenuAndNavigate(event, "/#donate")}
                  aria-current={active === "/#donate" ? "location" : undefined}
                  className="inline-flex items-center justify-center rounded-full bg-brand-green px-5 py-3 text-center text-base font-medium text-white"
                >
                  Support us
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  )
}
