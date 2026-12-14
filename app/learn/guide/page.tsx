import type { Metadata } from "next"
import { ChevronDown, FileUp, KeyRound, LockOpen, Send } from "lucide-react"

import { Stagger, StaggerItem } from "@/components/motion"
import { PageHero } from "@/components/sentrypix/ui"
import { createPageMetadata } from "@/lib/seo"

export const metadata: Metadata = createPageMetadata({
  title: "User Guide",
  description:
    "Encrypt a file, send the .spx package, share the password separately, and restore the original.",
  path: "/learn/guide",
})

const steps = [
  [FileUp, "Choose a file", "Any non-empty file within your size limit."],
  [KeyRound, "Set a password", "Type a strong one, or generate it."],
  [
    Send,
    "Send the .spx",
    "Use your usual channel. Share the password elsewhere.",
  ],
  [LockOpen, "Recipient restores", "They open Decrypt and enter the password."],
] as const

const faqs = [
  [
    "Why was my file rejected?",
    "It’s empty or over the size limit set in Settings.",
  ],
  [
    "Why did decryption fail?",
    "Wrong password, or the package was modified. Both give the same message on purpose.",
  ],
  [
    "Where did my result go?",
    "Results live in memory only. A refresh clears them, so download first.",
  ],
  [
    "How do I open classical or old .cpx files?",
    "Enter the Caesar key and rails, or import the recovery note saved with the package.",
  ],
] as const

export default function GuidePage() {
  return (
    <>
      <PageHero title="Guide" description="Four steps, start to finish." />
      <Stagger
        as="ol"
        className="page-container grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {steps.map(([Icon, title, copy], index) => (
          <StaggerItem as="li" key={title} className="surface-card relative">
            <span className="absolute top-5 right-5 font-mono text-xs text-muted-foreground">
              0{index + 1}
            </span>
            <Icon className="size-5 text-primary" />
            <h2 className="mt-4 text-base font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{copy}</p>
          </StaggerItem>
        ))}
      </Stagger>
      <section className="page-container mt-12 max-w-3xl">
        <h2 className="mb-4 text-xl font-semibold">FAQ</h2>
        <div className="divide-y rounded-2xl border bg-card">
          {faqs.map(([question, answer]) => (
            <details key={question} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  )
}
