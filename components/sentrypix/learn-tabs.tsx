"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"

import { spring } from "@/components/motion"
import { cn } from "@/lib/utils"

export const learnSections = [
  { href: "/learn", label: "Overview" },
  { href: "/learn/guide", label: "Guide" },
  { href: "/learn/security", label: "Security" },
  { href: "/learn/algorithms", label: "Algorithms" },
  { href: "/learn/about", label: "About" },
] as const

export function LearnTabs() {
  const path = usePathname()
  const reduce = useReducedMotion()
  return (
    <nav
      aria-label="Learn sections"
      className="page-container sticky top-16 z-30 -mb-2 pt-6"
    >
      <div className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border bg-card/80 p-1 shadow-xs backdrop-blur">
        {learnSections.map((section) => {
          const active = path === section.href
          return (
            <Link
              key={section.href}
              href={section.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "text-secondary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {active && (
                <motion.span
                  layoutId="learn-pill"
                  className="absolute inset-0 rounded-full bg-secondary"
                  transition={reduce ? { duration: 0 } : spring}
                />
              )}
              <span className="relative">{section.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
