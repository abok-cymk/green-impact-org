import React from "react"
import useSWR from "swr"
import useSWRMutation from "swr/mutation"
import { fetchToken, sendForm } from "@/lib/helpers"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { Section } from "../layout/Section"

export default function NewsletterForm() {
  const { data: formToken, isLoading: isLoadingToken } = useSWR(
    "/api/resend/subscribe",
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
  } = useSWRMutation("/api/resend/subscribe", sendForm)

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!formToken) return

    const formData = new FormData(e.currentTarget)
    formData.append("formToken", formToken)
    const payload = Object.fromEntries(formData.entries())

    trigger(payload)
  }

  const isAlreadySubscribed =
    submitResult && (submitResult as any).alreadySubscribed

  return (
    <Section>
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 py-12 text-center md:py-20">
        <div className="space-y-4">
          <h2 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight text-slate-900 md:text-6xl">
            Stay in sync with
            <br />
            Green Impact Innovators
          </h2>
          <p className="text-lg leading-relaxed text-slate-600">
            Get updates on our forest gardens, events and impact.
          </p>
        </div>

        {submitResult && !isAlreadySubscribed ? (
          <p
            role="status"
            className="inline-flex items-center gap-2 text-lg font-medium text-brand-green"
          >
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            You&apos;re subscribed to Green Impact Innovators updates.
          </p>
        ) : (
          <form
            onSubmit={handleFormSubmit}
            className="relative w-full max-w-xl space-y-4"
          >
            {/* Honeypot field wrapper */}
            <div
              className="absolute top-[-9999px] left-[-9999px]"
              aria-hidden="true"
            >
              <label htmlFor="website-newsletter">Leave this field blank</label>
              <input
                type="text"
                id="website-newsletter"
                name="website"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div className="flex w-full items-center gap-2 rounded-full border border-brand-green/25 bg-white p-1.5 transition-shadow focus-within:ring-2 focus-within:ring-brand-green/30">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <Input
                id="newsletter-email"
                type="email"
                name="email"
                placeholder="Email address"
                disabled={isMutating || isLoadingToken}
                required
                className="h-12 min-w-0 flex-1 border-0 bg-transparent px-5 text-base shadow-none placeholder:text-slate-400 focus-visible:ring-0"
              />
              <Button
                type="submit"
                disabled={isMutating || isLoadingToken || !formToken}
                className="h-12 shrink-0 rounded-full bg-brand-green px-7 text-base font-semibold text-white hover:bg-brand-lime"
              >
                {isMutating ? "..." : "Subscribe"}
              </Button>
            </div>

            <p className="text-sm leading-relaxed text-slate-500">
              We&apos;ll only email you about our work. Unsubscribe anytime.
            </p>

            {submitError && (
              <Alert
                variant="destructive"
                className="animate-in text-left duration-200 fade-in slide-in-from-top-1"
              >
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Subscription error</AlertTitle>
                <AlertDescription>{submitError.message}</AlertDescription>
              </Alert>
            )}

            {isAlreadySubscribed && (
              <p className="text-sm font-medium text-amber-700">
                You&apos;re already subscribed.
              </p>
            )}
          </form>
        )}
      </div>
    </Section>
  )
}