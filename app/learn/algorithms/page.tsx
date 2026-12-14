"use client"

import { ArrowRight, Check, Minus } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import * as React from "react"

import { FadeIn, spring } from "@/components/motion"
import { PageHero } from "@/components/sentrypix/ui"
import {
  caesarDecrypt,
  caesarEncrypt,
  railFenceDecrypt,
  railFenceEncrypt,
} from "@/lib/sentrypix/crypto"

const WORD = "SENTRYPIX"

export default function AlgorithmsPage() {
  const reduce = useReducedMotion()
  const [value, setValue] = React.useState(120)
  const [key, setKey] = React.useState(47)
  const [rails, setRails] = React.useState(3)
  const source = React.useMemo(() => new TextEncoder().encode(WORD), [])
  const single = caesarEncrypt(Uint8Array.of(value), key)[0]
  // Rail Fence is a permutation, so encrypting the indices shows the new order.
  const order = Array.from(
    railFenceEncrypt(
      Uint8Array.from(WORD, (_, index) => index),
      rails
    )
  )
  const shifted = caesarEncrypt(source, key)
  const transposed = railFenceEncrypt(shifted, rails)
  const restored = caesarDecrypt(railFenceDecrypt(transposed, rails), key)

  return (
    <>
      <PageHero
        title="Algorithms"
        description="Move the sliders. Classical ciphers are for learning only."
      />
      <section className="page-container space-y-4">
        <FadeIn className="surface-card grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="text-lg font-semibold">Caesar substitution</h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              (byte + key) mod 256
            </p>
            <Slider
              id="original-byte"
              label="Byte"
              value={value}
              min={0}
              max={255}
              onChange={setValue}
            />
            <Slider
              id="demo-key"
              label="Key"
              value={key}
              min={1}
              max={255}
              onChange={setKey}
            />
          </div>
          <div className="grid place-items-center rounded-xl bg-muted/60 p-6">
            <div className="flex items-center gap-4 text-center sm:gap-6">
              <Value label="original" value={value} />
              <ArrowRight className="text-muted-foreground" />
              <Value label="encrypted" value={single} accent />
              <ArrowRight className="text-muted-foreground" />
              <Value
                label="restored"
                value={caesarDecrypt(Uint8Array.of(single), key)[0]}
              />
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.06} className="surface-card">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">Rail Fence transposition</h2>
            <div className="w-full max-w-xs [&>div]:mt-0">
              <Slider
                id="demo-rails"
                label="Rails"
                value={rails}
                min={2}
                max={9}
                onChange={setRails}
              />
            </div>
          </div>
          <div className="mt-6 space-y-4">
            <Row label="Original">
              {WORD.split("").map((char, index) => (
                <Tile key={index}>{char}</Tile>
              ))}
            </Row>
            <Row label="Zig-zag read">
              {order.map((index) => (
                <motion.span
                  key={index}
                  layout={!reduce}
                  transition={spring}
                  className="grid size-10 place-items-center rounded-lg border border-ring/30 bg-secondary font-mono font-semibold text-secondary-foreground"
                >
                  {WORD[index]}
                </motion.span>
              ))}
            </Row>
          </div>
        </FadeIn>

        <FadeIn
          delay={0.12}
          className="rounded-2xl border border-white/10 bg-gradient-to-br from-[var(--hero-from)] to-[var(--hero-to)] p-5 text-white shadow-lift sm:p-6"
        >
          <h2 className="text-lg font-semibold">Hybrid, byte by byte</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <Bytes label="Original" bytes={source} />
            <Bytes label="+ Caesar" bytes={shifted} />
            <Bytes label="+ Rail Fence" bytes={transposed} />
            <Bytes label="Reversed" bytes={restored} />
          </div>
        </FadeIn>

        <FadeIn delay={0.18} className="surface-card">
          <h2 className="text-lg font-semibold">Classical vs Secure Mode</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium" />
                  <th className="py-2 pr-4 font-medium">Caesar + Rail Fence</th>
                  <th className="py-2 font-medium">AES-256-GCM</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Confidentiality", false, true],
                  ["Tamper detection", false, true],
                  ["Password-derived key", false, true],
                  ["Good for learning", true, true],
                ].map(([property, classical, secure]) => (
                  <tr key={String(property)} className="border-t">
                    <th className="py-3 pr-4 font-medium">{property}</th>
                    <td className="py-3 pr-4">
                      <Mark ok={Boolean(classical)} />
                    </td>
                    <td className="py-3">
                      <Mark ok={Boolean(secure)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FadeIn>
      </section>
    </>
  )
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <div className="mt-5">
      <label
        className="mb-2 flex justify-between text-sm font-medium"
        htmlFor={id}
      >
        {label}
        <span className="font-mono text-muted-foreground">{value}</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-primary"
      />
    </div>
  )
}

function Value({
  label,
  value,
  accent = false,
}: {
  label: string
  value: number
  accent?: boolean
}) {
  return (
    <div>
      <motion.span
        key={value}
        initial={{ opacity: 0.4, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className={`block font-mono text-3xl font-semibold sm:text-4xl ${accent ? "text-primary" : ""}`}
      >
        {value}
      </motion.span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

function Tile({ children }: { children: React.ReactNode }) {
  return (
    <span className="grid size-10 place-items-center rounded-lg border bg-muted/60 font-mono font-semibold">
      {children}
    </span>
  )
}

function Bytes({ label, bytes }: { label: string; bytes: Uint8Array }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <p className="mb-1.5 text-xs text-blue-100/80">{label}</p>
      <p className="font-mono text-xs leading-5 break-all">
        {Array.from(bytes).join(" ")}
      </p>
    </div>
  )
}

function Mark({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-flex items-center gap-1.5 text-success">
      <Check className="size-4" /> Yes
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <Minus className="size-4" /> No
    </span>
  )
}
