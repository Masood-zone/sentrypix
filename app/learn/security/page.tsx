import type { Metadata } from "next"
import { Check, Minus } from "lucide-react"

import { Stagger, StaggerItem } from "@/components/motion"
import { PageHero } from "@/components/sentrypix/ui"
import { createPageMetadata } from "@/lib/seo"

export const metadata: Metadata = createPageMetadata({
  title: "Security & Limitations",
  description:
    "What SentryPix protects, how Secure Mode works, and what still depends on you.",
  path: "/learn/security",
})

const protects = [
  [
    "Local processing",
    "Files never leave your browser. There is no upload endpoint.",
  ],
  [
    "AES-256-GCM",
    "Authenticated encryption. Wrong passwords and tampering fail.",
  ],
  [
    "PBKDF2 · 600k iterations",
    "Fresh salt and IV every time. Keys are non-extractable.",
  ],
  [
    "Hidden file details",
    "Name, type and size are encrypted inside the package.",
  ],
  ["No secrets stored", "Passwords, keys and file bytes are never saved."],
] as const

const yours = [
  ["Password strength", "Use a long, unique password."],
  [
    "Password delivery",
    "Send it through a different channel than the package.",
  ],
  ["Device trust", "Malware on either device can see the file."],
  ["After decryption", "SentryPix can’t control the restored copy."],
  ["Classical mode", "Caesar and Rail Fence are for learning, not protection."],
] as const

function Column({
  title,
  items,
  positive,
}: {
  title: string
  items: readonly (readonly [string, string])[]
  positive: boolean
}) {
  return (
    <div className="surface-card">
      <h2 className="text-lg font-semibold">{title}</h2>
      <Stagger as="ul" className="mt-4 space-y-3">
        {items.map(([name, detail]) => (
          <StaggerItem as="li" key={name} className="flex gap-3">
            <span
              className={
                positive
                  ? "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-success"
                  : "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-warning/15 text-warning"
              }
            >
              {positive ? (
                <Check className="size-3.5" />
              ) : (
                <Minus className="size-3.5" />
              )}
            </span>
            <span className="text-sm">
              <span className="font-medium">{name}</span>
              <span className="block text-muted-foreground">{detail}</span>
            </span>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  )
}

export default function SecurityPage() {
  return (
    <>
      <PageHero
        title="Security"
        description="What SentryPix handles, and what’s still on you."
      />
      <section className="page-container grid gap-4 md:grid-cols-2">
        <Column title="SentryPix protects" items={protects} positive />
        <Column title="Up to you" items={yours} positive={false} />
      </section>
      <p className="page-container mt-6 text-sm text-muted-foreground">
        SentryPix adds a protection step before transfer. It doesn’t replace
        your organization’s access control, endpoint security or transfer
        policy.
      </p>
    </>
  )
}
