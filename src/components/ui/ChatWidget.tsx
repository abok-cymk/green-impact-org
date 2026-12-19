import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, MessageCircle, Send, X } from "lucide-react"
import useSWRMutation from "swr/mutation"
import { openHumanChat } from "@/lib/tawk"

type Msg = { role: "user" | "assistant"; content: string }

const starters = [
  "What does Green Impact Innovators do?",
  "How can I donate?",
  "Where do you work?",
  "What awards have you won?",
]

const greeting: Msg = {
  role: "assistant",
  content:
    "Hello! I can answer questions about Green Impact Innovators. What would you like to know?",
}

const STORAGE_KEY = "gii-chat"

// Add any new route here (e.g. "/our_team": "Meet Our Team") and it works automatically
const ROUTE_LABELS: Record<string, string> = {
  "/contact": "Contact",
  "/support": "Support",
  "/stories": "Read Our Stories",
  "/our_team": "Meet Our Team",
}

// Optional: automatically show companion buttons when a route is suggested
const COMPANION_ROUTES: Record<string, string[]> = {
  "/contact": ["/support"],
}

// Dynamically build regexes from ROUTE_LABELS keys
const escapedRoutes = Object.keys(ROUTE_LABELS)
  .sort((a, b) => b.length - a.length)
  .map((r) => r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .join("|")

const ROUTE_REGEX = new RegExp(`(${escapedRoutes})(?=[.,!?;:)\\s]|$)`, "gi")

const TOKEN_REGEX = new RegExp(
  `(${escapedRoutes}(?=[.,!?;:)\\s]|$)|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}|(?:\\+?254|0)\\d{9}(?=[.,!?;:)\\s]|$))`,
  "gi"
)

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const PHONE_PATTERN = /^(?:\+?254|0)\d{9}$/

function formatWhatsAppUrl(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "")
  const international =
    digits.startsWith("0") && digits.length === 10
      ? "254" + digits.slice(1)
      : digits
  return ["https://wa.me", international].join("/")
}



async function sendChat(url: string, { arg }: { arg: { messages: Msg[] } }) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(arg),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || "Something went wrong")
  return data.reply as string
}

// Keep the conversation if the visitor refreshes the page (cleared when the tab closes)
function loadSaved(): Msg[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null")
    if (
      Array.isArray(saved) &&
      saved.length &&
      saved.every((m) => m?.role && typeof m?.content === "string")
    ) {
      return saved as Msg[]
    }
  } catch {
    // storage blocked or corrupted: start fresh
  }
  return [greeting]
}

function AssistantMessage({
  content,
  onNavigate,
}: {
  content: string
  onNavigate: () => void
}) {
  const directRoutes = Array.from(
    new Set(
      Array.from(content.matchAll(ROUTE_REGEX), (match) =>
        match[1].toLowerCase()
      )
    )
  )

  // Include companion routes (e.g. /support whenever /contact is suggested) without duplicates
  const actionRoutes = Array.from(
    new Set(
      directRoutes.flatMap((route) => [
        route,
        ...(COMPANION_ROUTES[route] ?? []),
      ])
    )
  ).filter((route) => Boolean(ROUTE_LABELS[route]))

  const matchedPhones = Array.from(
    new Set(
      content
        .split(TOKEN_REGEX)
        .filter((part) => Boolean(part) && PHONE_PATTERN.test(part))
    )
  )

  const parts = content.split(TOKEN_REGEX)

  return (
    <div className="max-w-[85%] space-y-2.5 rounded-2xl bg-slate-100 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800">
      <p className="wrap-break-word whitespace-pre-wrap">
        {parts.map((part, idx) => {
          if (!part) return null
          const normalized = part.toLowerCase()

          if (ROUTE_LABELS[normalized]) {
            return (
              <Link
                key={idx}
                to={normalized}
                onClick={onNavigate}
                className="font-medium text-brand-green underline decoration-brand-green/40 underline-offset-2 hover:text-brand-lime"
              >
                {ROUTE_LABELS[normalized]}
              </Link>
            )
          }

          if (EMAIL_PATTERN.test(part)) {
            return (
              <a
                key={idx}
                href={`mailto:${part}`}
                className="font-medium text-brand-green underline decoration-brand-green/40 underline-offset-2 hover:text-brand-lime"
              >
                {part}
              </a>
            )
          }

          if (PHONE_PATTERN.test(part)) {
            return (
              <a
                key={idx}
                href={formatWhatsAppUrl(part)}
                target="_blank"
                rel="noopener noreferrer"
                title="Chat on WhatsApp"
                className="font-medium text-brand-green underline decoration-brand-green/40 underline-offset-2 hover:text-brand-lime"
              >
                {part}
              </a>
            )
          }

          return <span key={idx}>{part}</span>
        })}
      </p>

      {(actionRoutes.length > 0 || matchedPhones.length > 0) && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {actionRoutes.map((route) => (
            <Link
              key={route}
              to={route}
              onClick={onNavigate}
              className="inline-flex items-center gap-1 rounded-full bg-brand-green px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-brand-lime"
            >
              <span>{ROUTE_LABELS[route]}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ))}

          {matchedPhones.map((phone) => (
            <a
              key={phone}
              href={formatWhatsAppUrl(phone)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-brand-green/40 bg-white px-3 py-1.5 text-xs font-medium text-brand-green shadow-xs transition-colors hover:bg-brand-green/10"
            >
              <span>WhatsApp Us</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Msg[]>(loadSaved)
  const [input, setInput] = useState("")
  const [error, setError] = useState("")
  const { trigger, isMutating: loading } = useSWRMutation("/api/chat", sendChat)

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)))
    } catch {
      // storage blocked: the chat still works, it just won't survive a refresh
    }
  }, [messages])
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" })
  }, [messages, loading, open])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  const send = async (text: string) => {
    const content = text.trim()
    if (!content || loading) return
    const next: Msg[] = [...messages, { role: "user", content }]
    setMessages(next)
    setInput("")
    setError("")
    try {
      // the greeting is for display only, so it isn't sent
      const reply = await trigger({
        messages: next.filter((m) => m.content !== greeting.content),
      })
      setMessages([...next, { role: "assistant", content: reply }])
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong")
    }
  }

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Chat with Green Impact Innovators"
          className="fixed inset-x-3 bottom-20 z-40 flex h-[70vh] max-h-136 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:right-5 sm:bottom-24 sm:h-128 sm:w-96"
        >
          <div className="flex items-center justify-between bg-brand-green px-4 py-3 text-white">
            <div>
              <p className="font-semibold">Ask Flora</p>
              <p className="text-xs text-white/80">
                AI assistant. It can make mistakes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1.5 hover:bg-white/15"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            aria-live="polite"
            translate="no"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user" ? "flex justify-end" : "flex justify-start"
                }
              >
                {m.role === "user" ? (
                  <p className="max-w-[85%] rounded-2xl bg-brand-green px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap text-white">
                    {m.content}
                  </p>
                ) : (
                  <AssistantMessage
                    content={m.content}
                    onNavigate={() => setOpen(false)}
                  />
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {starters.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-brand-green/30 px-3 py-1.5 text-left text-xs font-medium text-brand-green hover:bg-brand-green/10"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div
                className="flex justify-start"
                role="status"
                aria-label="The assistant is typing"
              >
                <span className="flex gap-1 rounded-2xl bg-slate-100 px-4 py-3">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="h-1.5 w-1.5 rounded-full bg-slate-400 motion-safe:animate-bounce"
                      style={{ animationDelay: `${d * 0.15}s` }}
                    />
                  ))}
                </span>
              </div>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}{" "}
                <Link
                  to="/contact"
                  onClick={() => setOpen(false)}
                  className="font-medium underline"
                >
                  Contact us instead
                </Link>
              </p>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="border-t border-slate-200 p-3"
          >
            <div className="flex items-center gap-2 rounded-full border border-slate-300 py-1 pr-1 pl-4 focus-within:border-brand-green focus-within:ring-2 focus-within:ring-brand-green/30">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder="Type your question"
                aria-label="Your question"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-green text-white transition-colors hover:bg-brand-lime disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-slate-500">
              Need a person?{" "}
              {import.meta.env.VITE_TAWK_PROPERTY_ID && import.meta.env.VITE_TAWK_WIDGET_ID && (
                <button type="button" className="mr-2 font-medium text-brand-green hover:underline"
                  onClick={() => {
                    void openHumanChat().then(() => setOpen(false)).catch(() => {
                      setError("Live chat could not be loaded. Please use the contact page.")
                    })
                  }}>
                  Talk to a Human
                </button>
              )}
              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="font-medium text-brand-green hover:underline"
              >
                Contact us
              </Link>
            </p>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close chat" : "Open chat"}
        aria-expanded={open}
        className="fixed right-5 bottom-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-green text-white shadow-lg transition-transform hover:scale-105 hover:bg-brand-lime active:scale-95"
      >
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </button>
    </>
  )
}
