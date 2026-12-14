"use client"

import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  File,
  FileArchive,
  FileAudio,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Loader2,
  X,
  type LucideIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import * as React from "react"

import { ease, spring } from "@/components/motion"
import { Button } from "@/components/ui/button"
import type { ProcessingStage } from "@/lib/sentrypix/types"
import { cn } from "@/lib/utils"

/* ---------- Step indicator ---------- */

export function Steps({
  steps,
  current,
}: {
  steps: string[]
  current: number
}) {
  return (
    <ol className="flex items-center gap-2 text-sm" aria-label="Progress">
      {steps.map((step, index) => {
        const done = index < current
        const active = index === current
        return (
          <li
            key={step}
            className="flex items-center gap-2"
            aria-current={active ? "step" : undefined}
          >
            <motion.span
              className="grid size-6 place-items-center rounded-full border text-xs font-semibold"
              animate={{
                backgroundColor:
                  done || active ? "var(--primary)" : "var(--card)",
                color:
                  done || active
                    ? "var(--primary-foreground)"
                    : "var(--muted-foreground)",
                borderColor:
                  done || active ? "var(--primary)" : "var(--border)",
              }}
              transition={{ duration: 0.25 }}
            >
              {done ? <Check className="size-3.5" /> : index + 1}
            </motion.span>
            <span
              className={cn(
                "font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground",
                !active && "hidden sm:inline"
              )}
            >
              {step}
            </span>
            {index < steps.length - 1 && (
              <span className="relative h-px w-6 overflow-hidden bg-border sm:w-10">
                <motion.span
                  className="absolute inset-y-0 left-0 bg-primary"
                  animate={{ width: done ? "100%" : "0%" }}
                  transition={{ duration: 0.35, ease }}
                />
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/* ---------- Segmented control ---------- */

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  id,
}: {
  label: string
  value: T
  options: { value: T; label: string; badge?: string }[]
  onChange: (value: T) => void
  id: string
}) {
  const reduce = useReducedMotion()
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  function onKeyDown(event: React.KeyboardEvent, index: number) {
    const delta =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0
    if (!delta) return
    event.preventDefault()
    const next = (index + delta + options.length) % options.length
    onChange(options[next].value)
    refs.current[next]?.focus()
  }
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border bg-muted/60 p-1"
    >
      {options.map((option, index) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "relative flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors",
              selected
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {selected && (
              <motion.span
                layoutId={`${id}-segment`}
                className="absolute inset-0 rounded-lg bg-card shadow-soft ring-1 ring-border"
                transition={reduce ? { duration: 0 } : spring}
              />
            )}
            <span className="relative">{option.label}</span>
            {option.badge && (
              <span className="relative rounded-full bg-success/15 px-1.5 py-0.5 text-[0.65rem] font-semibold text-success">
                {option.badge}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Password input ---------- */

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & {
    visible: boolean
    onToggleVisible: () => void
    actions?: React.ReactNode
    valid?: boolean
  }
>(function PasswordInput(
  { visible, onToggleVisible, actions, valid, className, ...props },
  ref
) {
  return (
    <div className="relative">
      <input
        ref={ref}
        type={visible ? "text" : "password"}
        className={cn("field pr-24 font-mono", className)}
        spellCheck={false}
        {...props}
      />
      <div className="absolute inset-y-0 right-1.5 flex items-center gap-0.5">
        <AnimatePresence>
          {valid && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="mr-1 grid size-5 place-items-center rounded-full bg-success text-white"
              aria-hidden="true"
            >
              <Check className="size-3" />
            </motion.span>
          )}
        </AnimatePresence>
        {actions}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onToggleVisible}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
    </div>
  )
})

/* ---------- Strength meter ---------- */

const strengthLevels = {
  empty: { score: 0, label: "", color: "bg-border" },
  weak: { score: 1, label: "Weak", color: "bg-destructive" },
  fair: { score: 2, label: "Fair", color: "bg-warning" },
  strong: { score: 4, label: "Strong", color: "bg-success" },
} as const

export function StrengthMeter({
  strength,
}: {
  strength: keyof typeof strengthLevels
}) {
  const level = strengthLevels[strength]
  return (
    <div className="mt-2 flex items-center gap-3" aria-live="polite">
      <div className="grid flex-1 grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className="h-1 overflow-hidden rounded-full bg-border"
          >
            <motion.span
              className={cn("block h-full rounded-full", level.color)}
              initial={false}
              animate={{ width: level.score >= segment ? "100%" : "0%" }}
              transition={{ duration: 0.3, ease, delay: segment * 0.03 }}
            />
          </span>
        ))}
      </div>
      <span className="w-12 text-right text-xs font-medium text-muted-foreground">
        {level.label && <span className="sr-only">Password strength: </span>}
        {level.label}
      </span>
    </div>
  )
}

/* ---------- Processing stages ---------- */

const stageLabels: Partial<Record<ProcessingStage, string>> = {
  reading: "Reading file",
  "reading-package": "Reading package",
  "deriving-key": "Deriving key",
  encrypting: "Encrypting",
  packaging: "Packaging",
  authenticating: "Authenticating",
  restoring: "Restoring file",
  hashing: "Checksumming",
  decrypting: "Decrypting",
  verifying: "Verifying",
}

export function StageProgress({
  stages,
  current,
}: {
  stages: ProcessingStage[]
  current: ProcessingStage | null
}) {
  // Track the furthest stage reached so out-of-list stages never move it back.
  const [active, setActive] = React.useState(0)
  const index =
    current === "ready" ? stages.length : current ? stages.indexOf(current) : -1
  if (index > active) setActive(index)
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border bg-muted/40 p-4"
      role="status"
      aria-live="polite"
    >
      <div className="h-1 overflow-hidden rounded-full bg-border">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: "4%" }}
          animate={{
            width: `${Math.max(4, ((active + 0.5) / stages.length) * 100)}%`,
          }}
          transition={{ duration: 0.4, ease }}
        />
      </div>
      <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {stages.map((stage, position) => {
          const done = position < active
          const now = position === active
          return (
            <li
              key={stage}
              className={cn(
                "flex items-center gap-2 text-sm transition-colors",
                done || now ? "text-foreground" : "text-muted-foreground/60"
              )}
            >
              {done ? (
                <Check className="size-4 text-success" />
              ) : now ? (
                <Loader2 className="size-4 animate-spin text-primary" />
              ) : (
                <span className="mx-1.5 size-1 rounded-full bg-current" />
              )}
              {stageLabels[stage] ?? stage}
            </li>
          )
        })}
      </ol>
    </motion.div>
  )
}

/* ---------- Errors ---------- */

export function ErrorAlert({
  message,
  shakeKey,
}: {
  message: string | null
  shakeKey?: number
}) {
  const reduce = useReducedMotion()
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={shakeKey}
          role="alert"
          initial={reduce ? false : { opacity: 0, x: 0 }}
          animate={
            reduce ? { opacity: 1 } : { opacity: 1, x: [0, -8, 8, -5, 5, 0] }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/8 p-3.5 text-sm font-medium text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function FieldError({ message }: { message?: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-1.5 text-sm text-destructive"
          role="alert"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  )
}

/* ---------- Selected file ---------- */

export function fileIcon(name: string, mime = ""): LucideIcon {
  const ext = name.split(".").pop()?.toLowerCase() ?? ""
  if (mime.startsWith("image/")) return FileImage
  if (mime.startsWith("video/")) return FileVideo
  if (mime.startsWith("audio/")) return FileAudio
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return FileArchive
  if (["xls", "xlsx", "csv", "ods"].includes(ext)) return FileSpreadsheet
  if (["pdf", "doc", "docx", "txt", "md", "rtf"].includes(ext)) return FileText
  if (["js", "ts", "tsx", "py", "java", "json", "html", "css"].includes(ext))
    return FileCode2
  return File
}

export function FileIcon({
  name,
  mime,
  className,
}: {
  name: string
  mime?: string
  className?: string
}) {
  return React.createElement(fileIcon(name, mime), { className })
}

export function SelectedFile({
  name,
  meta,
  icon: Icon,
  onRemove,
  removeLabel = "Remove selected file",
  disabled,
  children,
}: {
  name: string
  meta: React.ReactNode
  icon: LucideIcon
  onRemove: () => void
  removeLabel?: string
  disabled?: boolean
  children?: React.ReactNode
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.25, ease }}
      className="flex items-center gap-3 rounded-xl border bg-muted/40 p-3"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-card text-primary shadow-xs ring-1 ring-border">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{name}</p>
        <p className="truncate text-xs text-muted-foreground">{meta}</p>
        {children}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={onRemove}
        aria-label={removeLabel}
        disabled={disabled}
      >
        <X />
      </Button>
    </motion.div>
  )
}

/* ---------- Reveal ---------- */

export function Reveal({
  show,
  children,
}: {
  show: boolean
  children: React.ReactNode
}) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
