"use client"

import {
  Clock,
  Download,
  FileKey2,
  HardDrive,
  KeyRound,
  ShieldCheck,
} from "lucide-react"
import Link from "next/link"

import { FadeIn, Stagger, StaggerItem, SuccessCheck } from "@/components/motion"
import { Hint, LostResult } from "@/components/sentrypix/ui"
import { Steps } from "@/components/sentrypix/workflow-parts"
import { Button, buttonVariants } from "@/components/ui/button"
import { downloadBlob } from "@/lib/sentrypix/downloads"
import { formatBytes } from "@/lib/sentrypix/files"
import { cn } from "@/lib/utils"
import { useEncryptionStore } from "@/stores/workflow-store"

export default function EncryptionResultPage() {
  const { result, reset } = useEncryptionStore()
  if (!result) return <LostResult operation="encryption" />
  const secure = result.mode === "secure"
  return (
    <section className="page-container section-space">
      <div className="mx-auto max-w-2xl">
        <div className="mb-5">
          <Steps steps={["File", "Protect", "Done"]} current={3} />
        </div>
        <FadeIn className="surface-card text-center">
          <SuccessCheck className="mx-auto size-16" />
          <h1 className="mt-4 text-2xl font-semibold">Package ready</h1>
          <p className="mx-auto mt-1 max-w-md font-mono text-sm break-all text-muted-foreground">
            {result.encryptedFileName}
          </p>

          <Stagger className="mt-5 flex flex-wrap justify-center gap-1.5">
            <StaggerItem className="chip">
              <ShieldCheck className="size-3.5" />
              {secure ? "AES-256-GCM" : result.algorithm.replaceAll("_", " + ")}
            </StaggerItem>
            <StaggerItem className="chip">
              <HardDrive className="size-3.5" />
              {formatBytes(result.encryptedSize)}
            </StaggerItem>
            <StaggerItem className="chip">
              <Clock className="size-3.5" />
              {result.durationMs.toFixed(0)} ms
            </StaggerItem>
          </Stagger>

          <Button
            size="lg"
            className="mt-6 w-full"
            onClick={() =>
              downloadBlob(result.packageBlob, result.encryptedFileName)
            }
          >
            <Download /> Download .spx package
          </Button>
          {!secure && result.recoveryBlob && result.recoveryFileName && (
            <Button
              size="lg"
              variant="outline"
              className="mt-2 w-full"
              onClick={() =>
                downloadBlob(result.recoveryBlob!, result.recoveryFileName!)
              }
            >
              <FileKey2 /> Download recovery note
            </Button>
          )}

          <div className="mt-5 flex justify-center">
            {secure ? (
              <Hint icon={KeyRound}>Send the password separately.</Hint>
            ) : (
              <Hint tone="warning">Not secure: for learning only.</Hint>
            )}
          </div>
        </FadeIn>

        <FadeIn
          delay={0.2}
          className="mt-4 flex flex-wrap justify-center gap-2"
        >
          <Link
            href="/encrypt"
            className={buttonVariants({ variant: "ghost" })}
            onClick={reset}
          >
            Encrypt another
          </Link>
          <Link
            href="/decrypt"
            className={cn(buttonVariants({ variant: "ghost" }))}
          >
            Go to Decrypt
          </Link>
        </FadeIn>
      </div>
    </section>
  )
}
