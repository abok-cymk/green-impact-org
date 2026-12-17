import { useEffect, useId, useRef, useState } from "react"
import { BadgeCheck, X } from "lucide-react"
import { Dialog } from "radix-ui"
import useSWRMutation from "swr/mutation"

/* ---------- constants ---------- */

const TURNSTILE_ACTION = "testimonial" // must match the backend
const SITE_KEY =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env
    ?.VITE_TURNSTILE_SITE_KEY ?? "0x4AAAAAAGzx2wJVcnvpGm1e"

type Role =
  | "donor" | "volunteer" | "school_partner" | "parent"
  | "community_member" | "visitor" | "other"

const ROLES: { value: Role; label: string; phrase: string }[] = [
  { value: "donor", label: "I donated", phrase: "A donor" },
  { value: "volunteer", label: "I volunteered", phrase: "A volunteer" },
  { value: "school_partner", label: "School or teacher", phrase: "A school partner" },
  { value: "parent", label: "Parent or guardian", phrase: "A parent" },
  { value: "community_member", label: "Community member", phrase: "A community member" },
  { value: "visitor", label: "I visited", phrase: "A visitor" },
  { value: "other", label: "Something else", phrase: "A supporter" },
]

const QUESTIONS = [
  {
    id: "q_interaction",
    text: "How have you interacted with Green Impact Innovators?",
    hint: "For example: I gave a donation, I planted trees with the learners, my child eats at St. Mary's Nyalenda.",
    optional: false,
  },
  {
    id: "q_moment",
    text: "Which initiative or moment stood out to you?",
    hint: "For example: the forest garden, the Birthday Tree Initiative, the eco art from milk packets.",
    optional: false,
  },
  {
    id: "q_impact",
    text: "What difference did you see or feel yourself?",
    hint: "Optional, but a specific detail makes your story more believable.",
    optional: true,
  },
] as const

/* ---------- API ---------- */

type Answer = { questionId: string; question: string; answer: string }
type VerifyBody = {
  sessionId: string | null
  role: Role
  answers: Answer[]
  honeypot: string
  "cf-turnstile-response"?: string
}
type VerifyRes =
  | { status: "needs_followup"; sessionId: string; followUpQuestion: string; attemptsLeft: number }
  | {
      status: "ready" | "fallback"
      sessionId: string
      draftQuote: string | null
      badgeLabel: string | null
      headline: string | null
      submitToken: string
    }
type SubmitBody = {
  submitToken: string
  finalText: string
  headline: string
  displayName: string
  location: string
  anonymous: boolean
  consentPublish: true
  consentDataStorage: true
}

class ApiError extends Error {
  code: string
  constructor(code: string) {
    super(code)
    this.code = code
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.error ?? "server_error")
  return data as T
}
const verifyFetcher = (url: string, { arg }: { arg: VerifyBody }) => postJson<VerifyRes>(url, arg)
const submitFetcher = (url: string, { arg }: { arg: SubmitBody }) => postJson<unknown>(url, arg)

function errorMessage(e: unknown): string {
  switch (e instanceof ApiError ? e.code : "") {
    case "rate_limited":
      return "You've reached the limit for now. Please try again in a little while."
    case "bot_check_failed":
      return "We couldn't confirm you're human. Please try again."
    case "invalid_token":
      return "Your session expired. Please start again."
    case "already_submitted":
      return "This story was already submitted. Thank you!"
    case "invalid_input":
      return "Something looks off in your answers. Please check them and try again."
    default:
      return "Something went wrong. Please try again."
  }
}

/* ---------- Turnstile ---------- */

type TurnstileApi = {
  render: (el: HTMLElement, o: Record<string, unknown>) => string
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let turnstileLoading: Promise<void> | null = null
function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve()
  turnstileLoading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script")
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
    s.async = true
    s.defer = true
    s.onload = () => resolve()
    s.onerror = () => {
      turnstileLoading = null
      reject(new Error("turnstile"))
    }
    document.head.appendChild(s)
  })
  return turnstileLoading
}

/** Tokens are single-use, so a new box (new `key`) is mounted for every new session. */
function TurnstileBox({ onToken }: { onToken: (t: string | null) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let widgetId: string | undefined
    let cancelled = false
    loadTurnstile()
      .then(() => {
        if (cancelled || !ref.current || !window.turnstile) return
        widgetId = window.turnstile.render(ref.current, {
          sitekey: SITE_KEY,
          action: TURNSTILE_ACTION,
          callback: (t: string) => onToken(t),
          "expired-callback": () => onToken(null),
          "error-callback": () => {
            onToken(null)
            setFailed(true)
          },
        })
      })
      .catch(() => setFailed(true))
    return () => {
      cancelled = true
      if (widgetId) window.turnstile?.remove(widgetId)
    }
  }, [onToken])

  return (
    <div>
      <div ref={ref} />
      {failed && (
        <p className="text-xs text-red-700">
          The security check didn't load. Check your connection and reload the page.
        </p>
      )}
    </div>
  )
}

/* ---------- UI ---------- */

type Step = "role" | "questions" | "checking" | "followup" | "draft" | "done"

const inputCls =
  "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-brand-green focus:ring-2 focus:ring-brand-green/30"
const primaryBtn =
  "rounded-full bg-brand-green px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-lime disabled:opacity-50"
const ghostBtn =
  "rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"

export default function TestimonialInterview({ onClose }: { onClose: () => void }) {
  const uid = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const verify = useSWRMutation("/api/verify-testimonial", verifyFetcher)
  const submit = useSWRMutation("/api/submit-testimonial", submitFetcher)

  const [step, setStep] = useState<Step>("role")
  const [role, setRole] = useState<Role | null>(null)
  const [qIndex, setQIndex] = useState(0)
  const [answers, setAnswers] = useState<string[]>(["", "", ""])
  const [token, setToken] = useState<string | null>(null)
  const [tsKey, setTsKey] = useState(0)
  const [honeypot, setHoneypot] = useState("")

  const [sessionId, setSessionId] = useState<string | null>(null)
  const [followQ, setFollowQ] = useState("")
  const [followLeft, setFollowLeft] = useState(0)
  const [followAnswers, setFollowAnswers] = useState<string[]>([])
  const [followInput, setFollowInput] = useState("")

  const [submitToken, setSubmitToken] = useState("")
  const [aiDraft, setAiDraft] = useState("")
  const [badge, setBadge] = useState<string | null>(null)
  const [text, setText] = useState("")
  const [headline, setHeadline] = useState("")
  const [anonymous, setAnonymous] = useState(false)
  const [name, setName] = useState("")
  const [location, setLocation] = useState("")
  const [agreePublish, setAgreePublish] = useState(false)
  const [agreeStore, setAgreeStore] = useState(false)
  const [error, setError] = useState("")

  const dirty = step !== "done" && (answers.some((a) => a.trim()) || text.trim() !== "")
  const requestClose = () => {
    if (!dirty || window.confirm("Close and lose what you've written?")) onClose()
  }

  // Move focus to the step heading so screen-reader and keyboard users land in the right place.
  useEffect(() => {
    headingRef.current?.focus()
  }, [step, qIndex])

  const reset = () => {
    setStep("role"); setRole(null); setQIndex(0); setAnswers(["", "", ""])
    setSessionId(null); setFollowAnswers([]); setFollowInput(""); setSubmitToken("")
    setAiDraft(""); setBadge(null); setText(""); setHeadline(""); setError("")
    setToken(null); setTsKey((k) => k + 1)
  }

  const baseAnswers = (): Answer[] =>
    QUESTIONS.map((q, i) => ({ questionId: q.id, question: q.text, answer: answers[i].trim() })).filter(
      (a) => a.answer,
    )

  const runVerify = async (followList: string[], followQuestion: string) => {
    if (!role) return
    setError("")
    setStep("checking")
    // Follow-up answers travel as one item, which keeps the list within the API's limit of 4.
    const list = followList.length
      ? [
          ...baseAnswers(),
          { questionId: "q_followup", question: followQuestion, answer: followList.join(" ").slice(0, 600) },
        ]
      : baseAnswers()
    try {
      const res = await verify.trigger({
        sessionId,
        role,
        answers: list,
        honeypot,
        ...(sessionId || !token ? {} : { "cf-turnstile-response": token }),
      })
      setSessionId(res.sessionId)
      if (res.status === "needs_followup") {
        setFollowQ(res.followUpQuestion)
        setFollowLeft(res.attemptsLeft)
        setFollowInput("")
        setStep("followup")
        return
      }
      setSubmitToken(res.submitToken)
      setAiDraft(res.draftQuote ?? "")
      setText(res.draftQuote ?? "")
      setHeadline(res.headline ?? "")
      setBadge(res.status === "ready" ? res.badgeLabel : null)
      setStep("draft")
    } catch (e) {
      setError(errorMessage(e))
      if (sessionId) {
        setStep("followup")
      } else {
        setToken(null)
        setTsKey((k) => k + 1) // fresh single-use token for the retry
        setQIndex(QUESTIONS.length - 1)
        setStep("questions")
      }
    }
  }

  const sendFollowUp = () => {
    const next = [...followAnswers, followInput.trim()]
    setFollowAnswers(next)
    void runVerify(next, followQ)
  }

  const phrase = ROLES.find((r) => r.value === role)?.phrase ?? "A supporter"
  const city = location.trim()
  const previewLabel = anonymous
    ? `${phrase}${city ? ` from ${city}` : ""}`
    : `${name.trim() || "Your name"}${city ? `, ${city}` : ""}`
  const textOk = text.trim().length >= 20 && text.trim().length <= 500
  const canSubmit = textOk && agreePublish && agreeStore && (anonymous || name.trim().length > 0) && !submit.isMutating

  const doSubmit = async () => {
    setError("")
    try {
      await submit.trigger({
        submitToken,
        finalText: text.trim(),
        headline: headline.trim(),
        displayName: anonymous ? "" : name.trim(),
        location: city,
        anonymous,
        consentPublish: true,
        consentDataStorage: true,
      })
      setStep("done")
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  const heading = (t: string) => (
    <Dialog.Title ref={headingRef} tabIndex={-1} className="text-lg font-semibold text-slate-900 outline-none">
      {t}
    </Dialog.Title>
  )
  const q = QUESTIONS[qIndex]
  const lastQ = qIndex === QUESTIONS.length - 1
  const firstTwoOk = answers[0].trim().length >= 3 && answers[1].trim().length >= 3
  const qOk = q.optional ? true : answers[qIndex].trim().length >= 3

  return (
    <Dialog.Root open onOpenChange={(o) => !o && requestClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          onInteractOutside={(e) => e.preventDefault()}
          aria-describedby={`${uid}-desc`}
          className="fixed inset-x-0 bottom-0 z-50 max-h-[92vh] overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              {step === "role" && heading("How do you know us?")}
              {step === "questions" && heading(`Question ${qIndex + 1} of ${QUESTIONS.length}`)}
              {step === "checking" && heading("Reviewing your story...")}
              {step === "followup" && heading("One more detail")}
              {step === "draft" && heading("Your story, ready to edit")}
              {step === "done" && heading("Thank you!")}
              <Dialog.Description id={`${uid}-desc`} className="mt-1 text-sm text-slate-600">
                {step === "role" && "A few quick questions help us keep this wall genuine. It takes about two minutes."}
                {step === "questions" && q.text}
                {step === "checking" && "This only takes a moment."}
                {step === "followup" && "Your answer was a little short for us to match. A specific detail is all we need."}
                {step === "draft" && "We drafted this from your answers. Change anything, or write it all in your own words."}
                {step === "done" && "Your story will appear once our team has reviewed it."}
              </Dialog.Description>
            </div>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Close"
              className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {step === "questions" && (
            <div
              className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={QUESTIONS.length}
              aria-valuenow={qIndex + 1}
            >
              <div
                className="h-full rounded-full bg-brand-green transition-[width] duration-300"
                style={{ width: `${((qIndex + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
          )}

          {step === "role" && (
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => {
                    setRole(r.value)
                    setStep("questions")
                    setQIndex(0)
                  }}
                  className="rounded-xl border border-brand-green/30 px-3 py-3 text-left text-sm font-medium text-brand-green hover:bg-brand-green/10"
                >
                  {r.label}
                </button>
              ))}
            </div>
          )}

          {step === "questions" && (
            <div className="space-y-4">
              <label htmlFor={`${uid}-q`} className="sr-only">{q.text}</label>
              <textarea
                id={`${uid}-q`}
                value={answers[qIndex]}
                onChange={(e) => setAnswers(answers.map((a, i) => (i === qIndex ? e.target.value : a)))}
                maxLength={600}
                rows={4}
                placeholder={q.hint}
                className={inputCls}
              />
              {/* Honeypot: invisible to people, tempting to bots. */}
              <input
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                name="website"
                className="absolute left-[-9999px] h-0 w-0 opacity-0"
              />
              {lastQ && <TurnstileBox key={tsKey} onToken={setToken} />}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => (qIndex === 0 ? setStep("role") : setQIndex(qIndex - 1))}
                  className={ghostBtn}
                >
                  Back
                </button>
                {lastQ ? (
                  <button
                    type="button"
                    disabled={!firstTwoOk || !token}
                    onClick={() => void runVerify([], "")}
                    className={primaryBtn}
                  >
                    Continue
                  </button>
                ) : (
                  <button type="button" disabled={!qOk} onClick={() => setQIndex(qIndex + 1)} className={primaryBtn}>
                    Next
                  </button>
                )}
              </div>
            </div>
          )}

          {step === "checking" && (
            <div role="status" aria-label="Reviewing your story" className="space-y-3 py-2">
              <div className="h-4 w-3/4 rounded bg-slate-100 motion-safe:animate-pulse" />
              <div className="h-4 w-full rounded bg-slate-100 motion-safe:animate-pulse" />
              <div className="h-4 w-2/3 rounded bg-slate-100 motion-safe:animate-pulse" />
            </div>
          )}

          {step === "followup" && (
            <div className="space-y-4">
              <p className="rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm text-slate-800">{followQ}</p>
              <label htmlFor={`${uid}-f`} className="sr-only">{followQ}</label>
              <textarea
                id={`${uid}-f`}
                value={followInput}
                onChange={(e) => setFollowInput(e.target.value)}
                maxLength={300}
                rows={3}
                className={inputCls}
              />
              {followLeft === 0 && (
                <p className="text-xs text-slate-500">
                  If it's still hard to say, no problem. You can write your story in your own words next.
                </p>
              )}
              <div className="flex items-center justify-between">
                <button type="button" onClick={reset} className={ghostBtn}>Start over</button>
                <button type="button" disabled={followInput.trim().length < 3} onClick={sendFollowUp} className={primaryBtn}>
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === "draft" && (
            <div className="space-y-4">
              {badge ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-green/10 px-2.5 py-1 text-xs font-medium text-brand-green">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verified {badge}
                </span>
              ) : (
                <p className="rounded-xl bg-slate-100 px-3.5 py-2.5 text-xs text-slate-700">
                  We couldn't draft this for you, so please write your story in your own words. Our team reads every story before it goes live.
                </p>
              )}

              <div>
                <label htmlFor={`${uid}-h`} className="mb-1 block text-xs font-medium text-slate-700">Headline (optional)</label>
                <input id={`${uid}-h`} value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={80} className={inputCls} />
              </div>

              <div>
                <label htmlFor={`${uid}-t`} className="mb-1 block text-xs font-medium text-slate-700">Your story</label>
                <textarea
                  id={`${uid}-t`}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={500}
                  rows={6}
                  className={inputCls}
                />
                <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex gap-3">
                    <button type="button" className="font-medium text-brand-green hover:underline"
                      onClick={() => setText(baseAnswers().map((a) => a.answer).join(" ").slice(0, 500))}>
                      Use my own words
                    </button>
                    {aiDraft && (
                      <button type="button" className="font-medium text-brand-green hover:underline" onClick={() => setText(aiDraft)}>
                        Reset to draft
                      </button>
                    )}
                  </span>
                  <span>{text.trim().length}/500 (at least 20)</span>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 p-3.5">
                <label className="flex items-start gap-2 text-sm text-slate-800">
                  <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="mt-1" />
                  <span>Publish anonymously. We won't store your name.</span>
                </label>
                {!anonymous && (
                  <div>
                    <label htmlFor={`${uid}-n`} className="mb-1 block text-xs font-medium text-slate-700">Your name</label>
                    <input id={`${uid}-n`} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" className={inputCls} />
                  </div>
                )}
                <div>
                  <label htmlFor={`${uid}-c`} className="mb-1 block text-xs font-medium text-slate-700">City or town (optional)</label>
                  <input id={`${uid}-c`} value={location} onChange={(e) => setLocation(e.target.value)} maxLength={60} className={inputCls} />
                </div>
                <p className="text-xs text-slate-500">
                  Shown as: <span className="font-medium text-slate-800">{previewLabel}</span>
                </p>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <label className="flex items-start gap-2">
                  <input type="checkbox" checked={agreePublish} onChange={(e) => setAgreePublish(e.target.checked)} className="mt-0.5" />
                  <span>I agree that my story may be published on the Green Impact Innovators website, with the details shown above.</span>
                </label>
                <label className="flex items-start gap-2">
                  <input type="checkbox" checked={agreeStore} onChange={(e) => setAgreeStore(e.target.checked)} className="mt-0.5" />
                  <span>I understand that Green Impact Innovators stores my answers and details to review this story.</span>
                </label>
              </div>

              {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

              <div className="flex items-center justify-between">
                <button type="button" onClick={reset} className={ghostBtn}>Start over</button>
                <button type="button" disabled={!canSubmit} onClick={() => void doSubmit()} className={primaryBtn}>
                  {submit.isMutating ? "Sending..." : "Submit my story"}
                </button>
              </div>
            </div>
          )}

          {step === "done" && (
            <div className="flex justify-end">
              <button type="button" onClick={onClose} className={primaryBtn}>Close</button>
            </div>
          )}

          {error && step !== "draft" && (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
              {error.includes("start again") && (
                <button type="button" onClick={reset} className="ml-1 font-medium underline">Start over</button>
              )}
            </p>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}