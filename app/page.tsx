import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  FileLock2,
  FileUp,
  KeyRound,
  LockOpen,
  Send,
  ShieldCheck,
} from "lucide-react"

import { FadeIn, Stagger, StaggerItem } from "@/components/motion"
import { HeroVisual } from "@/components/sentrypix/hero-visual"
import { StructuredData } from "@/components/seo/structured-data"
import { buttonVariants } from "@/components/ui/button"
import { createPageMetadata } from "@/lib/seo"
import { cn } from "@/lib/utils"

export const metadata: Metadata = createPageMetadata({
  title: "Protect Confidential Files Before Transfer",
  description:
    "SentryPix encrypts files locally in your browser before you send them through existing internal or external communication platforms.",
  path: "/",
})

const steps = [
  [FileUp, "Choose a file"],
  [KeyRound, "Set a password"],
  [Send, "Send the .spx"],
  [LockOpen, "Recipient decrypts"],
] as const

export default function HomePage() {
  return (
    <>
      <StructuredData />
      <section className="page-container pt-2">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[var(--hero-from)] to-[var(--hero-to)] text-white shadow-lift ring-1 ring-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)] bg-[size:44px_44px]"
          />
          <div className="relative grid items-center gap-12 px-6 py-14 sm:px-10 lg:min-h-[520px] lg:grid-cols-[1.1fr_0.9fr] lg:px-14 lg:py-20">
            <FadeIn>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-blue-100">
                <ShieldCheck className="size-3.5" /> Runs entirely in your
                browser
              </span>
              <h1 className="mt-6 max-w-xl font-heading text-4xl leading-[1.08] font-semibold sm:text-5xl xl:text-6xl">
                Lock files before you send them.
              </h1>
              <p className="mt-5 max-w-md text-lg text-blue-100/85">
                AES-256 encryption, right here. Then share the way you already
                do.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/encrypt"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "bg-white text-[#112743] hover:bg-blue-50"
                  )}
                >
                  <FileLock2 /> Encrypt a file
                </Link>
                <Link
                  href="/decrypt"
                  className={cn(
                    buttonVariants({ size: "lg", variant: "outline" }),
                    "border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white dark:bg-white/5"
                  )}
                >
                  <LockOpen /> Decrypt
                </Link>
              </div>
            </FadeIn>
            <FadeIn delay={0.15}>
              <HeroVisual />
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="page-container section-space">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold">How it works</h2>
          <Link
            href="/learn"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Learn more
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
        <Stagger
          as="ol"
          className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {steps.map(([Icon, label], index) => (
            <StaggerItem
              as="li"
              key={label}
              className="surface-card-interactive flex items-center gap-4"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block font-mono text-xs text-muted-foreground">
                  0{index + 1}
                </span>
                <span className="font-medium">{label}</span>
              </span>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </>
  )
}
