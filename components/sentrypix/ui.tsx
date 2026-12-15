import Link from "next/link"
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  RotateCcw,
  type LucideIcon,
} from "lucide-react"
import type { ReactNode } from "react"

import { FadeIn } from "@/components/motion"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function PageHero({
  eyebrow,
  title,
  badge,
  description,
  children,
  className,
}: {
  eyebrow?: ReactNode
  title: string
  badge?: ReactNode
  description?: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <FadeIn
      className={cn(
        "page-container flex flex-wrap items-end justify-between gap-4 pt-10 pb-8 sm:pt-14",
        className
      )}
    >
      <div>
        {eyebrow && <span className="eyebrow mb-3">{eyebrow}</span>}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="page-title">{title}</h1>
          {badge}
        </div>
        {description && <p className="page-lead">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </FadeIn>
  )
}

type Tone = "info" | "warning" | "success"

const toneStyles: Record<Tone, string> = {
  warning:
    "border-amber-300/70 bg-amber-50 text-amber-950 dark:border-amber-500/25 dark:bg-amber-400/10 dark:text-amber-100",
  success:
    "border-green-300/70 bg-green-50 text-green-950 dark:border-green-500/25 dark:bg-green-400/10 dark:text-green-100",
  info: "border-blue-200 bg-blue-50/70 text-blue-950 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-100",
}
const toneIcons: Record<Tone, LucideIcon> = {
  warning: AlertTriangle,
  success: CheckCircle2,
  info: Info,
}

export function Notice({
  tone = "info",
  title,
  children,
}: {
  tone?: Tone
  title: string
  children?: ReactNode
}) {
  const Icon = toneIcons[tone]
  return (
    <div
      role={tone === "warning" ? "alert" : "note"}
      className={cn("flex gap-3 rounded-xl border p-4", toneStyles[tone])}
    >
      <Icon className="mt-0.5 size-4.5 shrink-0" />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        {children && (
          <div className="mt-1 text-sm leading-6 opacity-85">{children}</div>
        )}
      </div>
    </div>
  )
}

/** One-line contextual hint. */
export function Hint({
  tone = "info",
  icon,
  children,
  className,
}: {
  tone?: Tone
  icon?: LucideIcon
  children: ReactNode
  className?: string
}) {
  const Icon = icon ?? toneIcons[tone]
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-[0.8125rem] font-medium",
        toneStyles[tone],
        className
      )}
    >
      <Icon className="size-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

export function FeatureCard({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
}) {
  return (
    <article className="surface-card-interactive h-full">
      <span className="mb-4 grid size-10 place-items-center rounded-xl bg-secondary text-secondary-foreground">
        <Icon className="size-5" />
      </span>
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-1.5 text-sm leading-6 text-muted-foreground">
        {children}
      </div>
    </article>
  )
}

export function LostResult({
  operation,
}: {
  operation: "encryption" | "decryption"
}) {
  return (
    <div className="page-container section-space">
      <FadeIn className="surface-card mx-auto max-w-md py-10 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
          <RotateCcw className="size-6" />
        </span>
        <h1 className="mt-5 text-xl font-semibold">
          Temporary result unavailable
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Results aren’t kept after a refresh. Run it again.
        </p>
        <Link
          className={cn(buttonVariants(), "mt-6")}
          href={operation === "encryption" ? "/encrypt" : "/decrypt"}
        >
          Start {operation} again
        </Link>
      </FadeIn>
    </div>
  )
}
