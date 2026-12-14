"use client"

import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
  type Transition,
} from "motion/react"
import * as React from "react"

export const ease = [0.22, 1, 0.36, 1] as const
export const spring: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 34,
}

/** Fades and lifts its children into view. Static when reduced motion is on. */
export function FadeIn({
  delay = 0,
  y = 12,
  children,
  ...props
}: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease, delay }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
}
const staggerChild = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
}

/** Staggers the entrance of each direct `StaggerItem`. */
export function Stagger({
  as = "div",
  children,
  ...props
}: HTMLMotionProps<"div"> & { as?: "div" | "ol" | "ul" }) {
  const reduce = useReducedMotion()
  const Component = (
    as === "ol" ? motion.ol : as === "ul" ? motion.ul : motion.div
  ) as typeof motion.div
  return (
    <Component
      variants={staggerParent}
      initial={reduce ? false : "hidden"}
      animate="show"
      {...props}
    >
      {children}
    </Component>
  )
}

export function StaggerItem({
  as = "div",
  children,
  ...props
}: HTMLMotionProps<"div"> & { as?: "div" | "li" }) {
  const Component = (as === "li" ? motion.li : motion.div) as typeof motion.div
  return (
    <Component variants={staggerChild} {...props}>
      {children}
    </Component>
  )
}

/** Animated check mark used on success screens. */
export function SuccessCheck({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 18 }}
    >
      <svg viewBox="0 0 64 64" className="size-full" aria-hidden="true">
        <circle cx="32" cy="32" r="32" className="fill-success/12" />
        <motion.circle
          cx="32"
          cy="32"
          r="22"
          className="fill-success"
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            delay: 0.1,
            type: "spring",
            stiffness: 260,
            damping: 16,
          }}
          style={{ originX: "50%", originY: "50%" }}
        />
        <motion.path
          d="M22 33 l7 7 l13 -15"
          fill="none"
          stroke="white"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.3, duration: 0.35, ease }}
        />
      </svg>
    </motion.div>
  )
}

/** Keeps a modal's focus inside it, restores focus on close, closes on Escape. */
export function useDialogFocus(
  open: boolean,
  ref: React.RefObject<HTMLElement | null>,
  onClose: () => void
) {
  const closeRef = React.useRef(onClose)
  React.useEffect(() => {
    closeRef.current = onClose
  })
  React.useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const node = ref.current
    const focusables = () =>
      Array.from(
        node?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      )
    focusables()[0]?.focus()
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== "Tab") return
      const items = focusables()
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      previous?.focus?.()
    }
  }, [open, ref])
}
