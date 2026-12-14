"use client"

import {
  ChevronRight,
  History as HistoryIcon,
  LockKeyhole,
  LockOpen,
  Search,
  Trash2,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import Link from "next/link"
import * as React from "react"

import { ease } from "@/components/motion"
import { PageHero } from "@/components/sentrypix/ui"
import { Segmented } from "@/components/sentrypix/workflow-parts"
import { Button, buttonVariants } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { formatBytes } from "@/lib/sentrypix/files"
import type { ActivityRecord } from "@/lib/sentrypix/types"
import { cn } from "@/lib/utils"
import { useHistoryStore } from "@/stores/history-store"

type Filter = "all" | "encrypt" | "decrypt" | "failed"

const dateFormat = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

export default function HistoryPage() {
  const reduce = useReducedMotion()
  const { records, clear } = useHistoryStore()
  const [query, setQuery] = React.useState("")
  const [filter, setFilter] = React.useState<Filter>("all")
  const [detail, setDetail] = React.useState<ActivityRecord | null>(null)
  const [confirmClear, setConfirmClear] = React.useState(false)
  const filtered = records.filter(
    (record) =>
      record.fileName.toLowerCase().includes(query.toLowerCase()) &&
      (filter === "all" ||
        (filter === "failed"
          ? record.status === "failed"
          : record.operation === filter))
  )

  return (
    <>
      <PageHero
        title="History"
        description="Summaries stored in this browser only. Never contents or passwords."
      >
        <Button
          variant="outline"
          onClick={() => setConfirmClear(true)}
          disabled={!records.length}
        >
          <Trash2 /> Clear
        </Button>
      </PageHero>
      <section className="page-container">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute top-3 left-3.5 size-5 text-muted-foreground" />
            <span className="sr-only">Search history</span>
            <input
              className="field pl-11"
              placeholder="Search files"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="sm:w-96">
            <Segmented
              id="history-filter"
              label="Filter history"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "encrypt", label: "Encrypted" },
                { value: "decrypt", label: "Decrypted" },
                { value: "failed", label: "Failed" },
              ]}
            />
          </div>
        </div>

        <div className="surface-card mt-4 overflow-hidden p-0 sm:p-0">
          {filtered.length ? (
            <ul className="divide-y">
              <AnimatePresence initial={false}>
                {filtered.map((record, index) => {
                  const Icon =
                    record.operation === "encrypt" ? LockKeyhole : LockOpen
                  return (
                    <motion.li
                      key={record.id}
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: 0.3,
                        ease,
                        delay: Math.min(index, 10) * 0.03,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setDetail(record)}
                        aria-label={`View details for ${record.fileName}`}
                        className="group flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors hover:bg-accent/60 sm:px-5"
                      >
                        <span
                          className={cn(
                            "grid size-10 shrink-0 place-items-center rounded-xl",
                            record.status === "failed"
                              ? "bg-destructive/10 text-destructive"
                              : "bg-secondary text-secondary-foreground"
                          )}
                        >
                          <Icon className="size-4.5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">
                            {record.fileName}
                          </span>
                          <span className="block text-xs text-muted-foreground capitalize">
                            {record.operation}ed · {record.mode ?? "legacy"} ·{" "}
                            {formatBytes(record.fileSize)}
                          </span>
                        </span>
                        <span className="hidden text-sm text-muted-foreground sm:block">
                          {dateFormat.format(new Date(record.createdAt))}
                        </span>
                        <StatusPill status={record.status} />
                        <ChevronRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5" />
                      </button>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>
          ) : (
            <div className="grid min-h-72 place-items-center p-8 text-center">
              <div>
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
                  <HistoryIcon className="size-6" />
                </span>
                <h2 className="mt-4 text-lg font-semibold">
                  {records.length ? "No matches" : "Nothing here yet"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {records.length
                    ? "Try a different search or filter."
                    : "Your encryptions and decryptions will show up here."}
                </p>
                {!records.length && (
                  <Link
                    href="/encrypt"
                    className={cn(buttonVariants({ size: "sm" }), "mt-5")}
                  >
                    Encrypt a file
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <Dialog
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title="Activity details"
      >
        {detail && (
          <dl className="divide-y text-sm">
            <Row label="File" value={detail.fileName} />
            <Row label="Operation" value={detail.operation} />
            <Row label="Mode" value={detail.mode ?? "Legacy"} />
            <Row label="Size" value={formatBytes(detail.fileSize)} />
            <Row
              label="Duration"
              value={`${detail.durationMs.toFixed(1)} ms`}
            />
            <Row label="Integrity" value={detail.integrityStatus} />
            <Row label="Status" value={detail.status} />
            <Row
              label="Date"
              value={new Date(detail.createdAt).toLocaleString()}
            />
          </dl>
        )}
      </Dialog>

      <Dialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear history?"
        description="Removes all summaries from this browser."
      >
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmClear(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              clear()
              setConfirmClear(false)
            }}
          >
            Clear history
          </Button>
        </div>
      </Dialog>
    </>
  )
}

function StatusPill({ status }: { status: ActivityRecord["status"] }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        status === "completed"
          ? "bg-success/12 text-success"
          : "bg-destructive/10 text-destructive"
      )}
    >
      {status === "completed" ? "Done" : "Failed"}
    </span>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium break-all capitalize">{value}</dd>
    </div>
  )
}
