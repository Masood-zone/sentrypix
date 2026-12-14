"use client"

import { Shuffle, ShieldCheck } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { ease } from "@/components/motion"
import type { ClassicalAlgorithm } from "@/lib/sentrypix/spx-package"
import { cn } from "@/lib/utils"
import { useEncryptionStore } from "@/stores/workflow-store"

const classicalLabels: Record<ClassicalAlgorithm, string> = {
  CAESAR: "Uses Caesar Cipher",
  RAIL_FENCE: "Uses Rail Fence",
  CAESAR_RAIL_FENCE: "Uses Caesar Cipher + Rail Fence",
}

/** Shows which algorithm the selected encryption mode uses. */
export function EncryptionBadge() {
  const mode = useEncryptionStore((state) => state.mode)
  const algorithm = useEncryptionStore((state) => state.classicalAlgorithm)
  const reduce = useReducedMotion()
  const secure = mode === "secure"
  const label = secure ? "Uses AES-256 encryption" : classicalLabels[algorithm]
  return (
    <span aria-live="polite" className="inline-flex">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={label}
          initial={reduce ? false : { opacity: 0, y: 4, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? undefined : { opacity: 0, y: -4, scale: 0.96 }}
          transition={{ duration: 0.2, ease }}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium",
            secure
              ? "border-success/25 bg-success/10 text-success"
              : "border-ring/25 bg-secondary text-secondary-foreground"
          )}
        >
          {secure ? (
            <ShieldCheck className="size-4" />
          ) : (
            <Shuffle className="size-4" />
          )}
          {label}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
