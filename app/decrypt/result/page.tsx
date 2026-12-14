/* eslint-disable @next/next/no-img-element */
"use client"

import { Clock, Download, FileType, HardDrive, ShieldCheck } from "lucide-react"
import Link from "next/link"

import { FadeIn, Stagger, StaggerItem, SuccessCheck } from "@/components/motion"
import { LostResult } from "@/components/sentrypix/ui"
import { FileIcon, Steps } from "@/components/sentrypix/workflow-parts"
import { Button, buttonVariants } from "@/components/ui/button"
import { downloadBlob } from "@/lib/sentrypix/downloads"
import { formatBytes } from "@/lib/sentrypix/files"
import { useDecryptionStore } from "@/stores/workflow-store"

export default function DecryptionResultPage() {
  const { result, reset } = useDecryptionStore()
  if (!result) return <LostResult operation="decryption" />
  const { metadata } = result
  const preview = Boolean(
    result.previewUrl && metadata.originalMimeType.startsWith("image/")
  )
  return (
    <section className="page-container section-space">
      <div className="mx-auto max-w-2xl">
        <div className="mb-5">
          <Steps steps={["Package", "Unlock", "Done"]} current={3} />
        </div>
        <FadeIn className="surface-card text-center">
          <SuccessCheck className="mx-auto size-16" />
          <h1 className="mt-4 text-2xl font-semibold">File restored</h1>
          <p className="mx-auto mt-1 max-w-md font-mono text-sm break-all text-muted-foreground">
            {metadata.originalFileName}
          </p>

          <FadeIn
            delay={0.15}
            className="mt-5 grid min-h-40 place-items-center overflow-hidden rounded-xl border bg-muted/40 p-3"
          >
            {preview ? (
              <img
                src={result.previewUrl}
                alt={`Recovered ${metadata.originalFileName}`}
                className="max-h-[420px] w-full rounded-lg object-contain"
              />
            ) : (
              <span className="grid size-16 place-items-center rounded-2xl bg-card text-primary shadow-soft ring-1 ring-border">
                <FileIcon
                  name={metadata.originalFileName}
                  mime={metadata.originalMimeType}
                  className="size-7"
                />
              </span>
            )}
          </FadeIn>

          <Stagger className="mt-5 flex flex-wrap justify-center gap-1.5">
            <StaggerItem className="chip">
              <ShieldCheck className="size-3.5" />
              {result.mode === "secure" ? "Authenticated" : "Checksum verified"}
            </StaggerItem>
            <StaggerItem className="chip">
              <HardDrive className="size-3.5" />
              {formatBytes(result.blob.size)}
            </StaggerItem>
            <StaggerItem className="chip">
              <FileType className="size-3.5" />
              {metadata.originalMimeType}
            </StaggerItem>
            <StaggerItem className="chip">
              <Clock className="size-3.5" />
              {result.durationMs.toFixed(0)} ms
            </StaggerItem>
          </Stagger>

          <Button
            size="lg"
            className="mt-6 w-full"
            onClick={() => downloadBlob(result.blob, metadata.originalFileName)}
          >
            <Download /> Download file
          </Button>
        </FadeIn>

        <FadeIn
          delay={0.2}
          className="mt-4 flex flex-wrap justify-center gap-2"
        >
          <Link
            href="/decrypt"
            className={buttonVariants({ variant: "ghost" })}
            onClick={reset}
          >
            Decrypt another
          </Link>
          <Link
            href="/encrypt"
            className={buttonVariants({ variant: "ghost" })}
            onClick={reset}
          >
            Encrypt a file
          </Link>
        </FadeIn>
      </div>
    </section>
  )
}
