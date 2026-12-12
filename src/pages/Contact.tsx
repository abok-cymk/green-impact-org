import { useState } from "react"
import { CheckCircle2, AlertCircle, Send } from "lucide-react"
import useSWR from "swr"
import useSWRMutation from "swr/mutation"
import { fetchToken, sendForm } from "@/lib/helpers"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const interests = ["Volunteer", "Partner", "Donate", "Say hello"]

const fieldClass =
  "w-full rounded-xl border border-brand-green/20 bg-white px-4 py-2.5 text-slate-900 transition-all placeholder:text-slate-400 focus:border-brand-green focus:ring-2 focus:ring-brand-green/30 focus:outline-none"

export default function Contact() {
  const [interest, setInterest] = useState("Say hello")

  const { data: formToken, isLoading: isLoadingToken } = useSWR(
    "/api/resend/contact",
    fetchToken,
    {
      revalidateOnFocus: true,
      revalidateIfStale: true,
      dedupingInterval: 0,
    }
  )

  const {
    trigger,
    isMutating,
    error: submitError,
    data: submitResult,
  } = useSWRMutation("/api/resend/contact", sendForm)

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!formToken) return

    const formData = new FormData(e.currentTarget)
    formData.append("formToken", formToken)
    const payload = Object.fromEntries(formData.entries())
    // The chosen interest travels inside the message, so the API still gets the same fields
    payload.message = `I'd like to: ${interest}\n\n${payload.message}`

    trigger(payload)
  }

  if (submitResult) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-4 px-6 pt-32 pb-20 text-center text-slate-900">
        <CheckCircle2 className="h-16 w-16 animate-bounce text-emerald-500" />
        <h2 className="text-2xl font-bold">Message sent</h2>
        <p className="max-w-sm text-slate-600">
          Thank you for reaching out to Green Impact Innovators. We will get
          back to you shortly.
        </p>
      </div>
    )
  }

  return (
    <section className="mx-auto w-full max-w-xl min-w-0 px-6 pt-32 pb-20 text-slate-900 md:pt-40">
      <h1 className="font-display text-4xl leading-[1.1] font-bold tracking-tight md:text-5xl">
        Get in touch
      </h1>
      <p className="mt-3 mb-10 text-lg text-slate-600">
        Whether you want to volunteer, partner with us or just say hello, we'd
        love to hear from you.
      </p>
      <form onSubmit={handleFormSubmit} className="space-y-5">
        {/* Honeypot field */}
        <div
          className="absolute top-[-9999px] left-[-9999px]"
          aria-hidden="true"
        >
          <label htmlFor="website">Leave this field blank</label>
          <input
            type="text"
            id="website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">
            I'd like to
          </legend>
          <div className="flex flex-wrap gap-2">
            {interests.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={interest === item}
                onClick={() => setInterest(item)}
                className={
                  interest === item
                    ? "rounded-full bg-brand-green px-4 py-1.5 text-sm font-medium text-white"
                    : "rounded-full border border-brand-green/30 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-green/10"
                }
              >
                {item}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
            Name
          </label>
          <input type="text" id="name" name="name" className={fieldClass} placeholder="Your name" required />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input type="email" id="email" name="email" className={fieldClass} placeholder="you@example.com" required />
        </div>
        <div>
          <label htmlFor="message" className="mb-1 block text-sm font-medium text-slate-700">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            className={`${fieldClass} resize-none`}
            placeholder="Tell us how you'd like to get involved"
            required
          />
        </div>

        {submitError && (
          <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-1 duration-200">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Submission error</AlertTitle>
            <AlertDescription>{submitError.message}</AlertDescription>
          </Alert>
        )}

        <button
          type="submit"
          disabled={isMutating || isLoadingToken || !formToken}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-green px-6 py-3 text-base font-medium text-white transition-all hover:bg-brand-lime active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className={`h-5 w-5 ${isMutating ? "animate-pulse" : ""}`} />
          {isMutating ? "Sending..." : "Send message"}
        </button>
      </form>
    </section>
  )
}