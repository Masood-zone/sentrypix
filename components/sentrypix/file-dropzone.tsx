"use client"

import { UploadCloud } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import * as React from "react"

import { cn } from "@/lib/utils"

export function FileDropzone({
  accept,
  title,
  description,
  onFile,
  disabled = false,
}: {
  accept: string
  title: string
  description: string
  onFile: (file: File) => void
  disabled?: boolean
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const depth = React.useRef(0)
  const [dragging, setDragging] = React.useState(false)
  const reduce = useReducedMotion()

  function receive(files: FileList | null): void {
    if (!disabled && files?.[0]) onFile(files[0])
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      className={cn(
        "group relative grid min-h-56 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-input bg-muted/30 p-6 text-center transition-[border-color,background-color,box-shadow] duration-200 focus-within:border-ring hover:border-ring/60 hover:bg-accent/50",
        dragging &&
          "border-ring bg-accent shadow-[0_0_0_6px_color-mix(in_oklch,var(--ring)_15%,transparent)]",
        disabled && "pointer-events-none opacity-60"
      )}
      onClick={() => inputRef.current?.click()}
      onDragEnter={(event) => {
        event.preventDefault()
        depth.current += 1
        setDragging(true)
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => {
        depth.current -= 1
        if (depth.current <= 0) setDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        depth.current = 0
        setDragging(false)
        receive(event.dataTransfer.files)
      }}
    >
      <div>
        <motion.span
          className="mx-auto grid size-14 place-items-center rounded-2xl bg-card text-primary shadow-soft ring-1 ring-border"
          animate={
            reduce
              ? undefined
              : dragging
                ? { y: -6, scale: 1.08 }
                : { y: 0, scale: 1 }
          }
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
        >
          <UploadCloud className="size-6 transition-transform duration-300 group-hover:-translate-y-0.5" />
        </motion.span>
        <p className="mt-4 font-medium">{dragging ? "Drop it here" : title}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          <span className="font-medium text-primary underline-offset-4 group-hover:underline">
            Browse
          </span>{" "}
          or drag &amp; drop · {description}
        </p>
        <input
          ref={inputRef}
          className="sr-only"
          type="file"
          accept={accept}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => {
            receive(event.target.files)
            event.target.value = ""
          }}
          disabled={disabled}
          aria-label={title}
        />
      </div>
    </motion.div>
  )
}
