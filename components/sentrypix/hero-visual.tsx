"use client"

import { FileText, LockKeyhole, LockKeyholeOpen } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import * as React from "react"

import { ease } from "@/components/motion"

const PLAIN = "Q3 revenue: 4.2M · Payroll attached"
const GLYPHS = "ABCDEF0123456789abcdef+/="

function scramble(text: string, seed: number) {
  return text
    .split("")
    .map((char, index) =>
      char === " " ? " " : GLYPHS[(index * 7 + seed * 13) % GLYPHS.length]
    )
    .join("")
}

/** Looping file → encrypted package illustration for the home hero. */
export function HeroVisual() {
  const reduce = useReducedMotion()
  const [locked, setLocked] = React.useState(true)
  const [seed, setSeed] = React.useState(0)

  React.useEffect(() => {
    if (reduce) return
    const toggle = window.setInterval(() => setLocked((value) => !value), 2600)
    const shuffle = window.setInterval(() => setSeed((value) => value + 1), 110)
    return () => {
      window.clearInterval(toggle)
      window.clearInterval(shuffle)
    }
  }, [reduce])

  return (
    <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
      <motion.div
        className="absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(126,170,230,0.35),transparent_65%)] blur-2xl"
        animate={reduce ? undefined : { opacity: locked ? 1 : 0.4 }}
        transition={{ duration: 0.8 }}
      />
      <div className="relative rounded-3xl border border-white/15 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <motion.span
            className="grid size-12 place-items-center rounded-2xl"
            animate={{
              backgroundColor: locked
                ? "rgba(168,200,238,0.22)"
                : "rgba(255,255,255,0.08)",
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={locked ? "lock" : "file"}
                initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.5, opacity: 0, rotate: 20 }}
                transition={{ duration: 0.3, ease }}
              >
                {locked ? (
                  <LockKeyhole className="size-6 text-blue-100" />
                ) : (
                  <FileText className="size-6 text-blue-100" />
                )}
              </motion.span>
            </AnimatePresence>
          </motion.span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-sm font-medium">
              report
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={locked ? "spx" : "pdf"}
                  className="inline-block"
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -8, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  {locked ? ".spx" : ".pdf"}
                </motion.span>
              </AnimatePresence>
            </p>
            <p className="text-xs text-blue-100/70">
              {locked ? "AES-256-GCM · protected" : "Plain file · readable"}
            </p>
          </div>
          <motion.span
            className="rounded-full px-2.5 py-1 text-[0.7rem] font-semibold"
            animate={{
              backgroundColor: locked
                ? "rgba(98,219,138,0.18)"
                : "rgba(244,181,106,0.18)",
              color: locked ? "#9ff0b9" : "#f8cf9c",
            }}
          >
            {locked ? "Locked" : "Exposed"}
          </motion.span>
        </div>
        <div className="mt-5 space-y-2 rounded-2xl bg-black/20 p-4 font-mono text-xs leading-5">
          {[0, 1, 2].map((line) => (
            <p
              key={line}
              className={locked ? "text-blue-200/70" : "text-white/90"}
            >
              {locked
                ? scramble(PLAIN.slice(0, 34 - line * 6), seed + line)
                : PLAIN.slice(0, 34 - line * 6)}
            </p>
          ))}
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-blue-300 to-emerald-300"
            animate={{ width: locked ? "100%" : "0%" }}
            transition={{ duration: reduce ? 0 : 1.1, ease }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-[0.7rem] text-blue-100/60">
          <span className="inline-flex items-center gap-1">
            <LockKeyholeOpen className="size-3" /> In your browser
          </span>
          <span>No upload</span>
        </div>
      </div>
    </div>
  )
}
