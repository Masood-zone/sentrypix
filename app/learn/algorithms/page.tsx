"use client"

import { Check } from "lucide-react"

import { FadeIn } from "@/components/motion"
import { PageHero } from "@/components/sentrypix/ui"

const STEPS = [
  {
    title: "Derive the key",
    detail: "PBKDF2-HMAC-SHA-256, 600,000 rounds",
    body: "Your password and a random 16-byte salt are turned into a 256-bit key. This step is deliberately slow, so guessing passwords is expensive.",
  },
  {
    title: "Encrypt",
    detail: "AES-256-GCM, 12-byte IV",
    body: "A fresh random IV is generated for every file. AES-GCM scrambles the bytes and adds a 16-byte authentication tag.",
  },
  {
    title: "Decrypt and verify",
    detail: "Tag checked before any output",
    body: "The key is rebuilt from your password and the salt stored in the header. If the password is wrong or the file was changed, decryption fails.",
  },
]

const PROPERTIES = [
  "Confidentiality",
  "Tamper detection",
  "Password-derived key",
  "Runs entirely in your browser",
]

export default function AlgorithmsPage() {
  return (
    <>
      <PageHero
        title="Algorithms"
        description="How Secure Mode protects your files with AES-256-GCM."
      />
      <section className="page-container space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <FadeIn
              key={step.title}
              delay={index * 0.06}
              className="surface-card"
            >
              <p className="font-mono text-xs text-muted-foreground">
                Step {index + 1}
              </p>
              <h2 className="mt-1 text-lg font-semibold">{step.title}</h2>
              <p className="mt-1 font-mono text-xs text-primary">
                {step.detail}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{step.body}</p>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.18} className="surface-card">
          <h2 className="text-lg font-semibold">What Secure Mode gives you</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {PROPERTIES.map((property) => (
              <li
                key={property}
                className="inline-flex items-center gap-2 text-sm"
              >
                <Check className="size-4 text-success" />
                {property}
              </li>
            ))}
          </ul>
        </FadeIn>
      </section>
    </>
  )
}
