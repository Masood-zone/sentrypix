import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowUpRight,
  BookOpen,
  Info,
  ShieldCheck,
  Sigma,
  type LucideIcon,
} from "lucide-react"

import { Stagger, StaggerItem } from "@/components/motion"
import { PageHero } from "@/components/sentrypix/ui"
import { createPageMetadata } from "@/lib/seo"

export const metadata: Metadata = createPageMetadata({
  title: "Learn",
  description:
    "How to use SentryPix, what it protects, how its algorithms work, and the project behind it.",
  path: "/learn",
})

const sections: [string, string, string, LucideIcon][] = [
  ["/learn/guide", "Guide", "Encrypt, send, restore in four steps.", BookOpen],
  [
    "/learn/security",
    "Security",
    "What’s protected, and what’s up to you.",
    ShieldCheck,
  ],
  [
    "/learn/algorithms",
    "Algorithms",
    "Play with Caesar and Rail Fence; compare with AES.",
    Sigma,
  ],
  ["/learn/about", "About", "The project and its author.", Info],
]

export default function LearnPage() {
  return (
    <>
      <PageHero title="Learn" description="Everything behind the buttons." />
      <Stagger className="page-container grid gap-4 sm:grid-cols-2">
        {sections.map(([href, title, copy, Icon]) => (
          <StaggerItem key={href}>
            <Link
              href={href}
              className="surface-card-interactive group flex h-full items-start gap-4"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                <Icon className="size-5" />
              </span>
              <span className="flex-1">
                <span className="flex items-center justify-between font-heading text-lg font-semibold">
                  {title}
                  <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {copy}
                </span>
              </span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  )
}
