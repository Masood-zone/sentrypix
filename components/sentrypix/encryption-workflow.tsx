/**
 * ============================================================================
 * ENCRYPT SCREEN: what the user clicks   [components/sentrypix/encryption-workflow.tsx]
 * ============================================================================
 * This is the user interface only. It does NOT encrypt anything by itself: it
 * collects the file + password (or recovery key) and hands the job down to the
 * worker. The cryptography itself is in secure.ts / crypto.ts / classical.ts.
 *
 * WHAT IS USED, AND WHERE (search for the name):
 *
 *  mode "secure"    (Recommended)
 *    - generateStrongPassword()   password.ts: random strong password
 *                                 (uses crypto.getRandomValues). Wand button.
 *    - passwordStrength()         password.ts: weak / fair / strong meter
 *    - encryptSecureInWorker()    worker-client.ts -> cipher.worker.ts
 *                                 -> secure.ts: AES-256-GCM + PBKDF2
 *
 *  mode "classical"   (learning only, NOT safe for secrets)
 *    - generateCaesarKey()        crypto.ts: random Caesar shift (1-255),
 *                                 the "auto-generate key" setting / button
 *    - encryptClassicalInWorker() worker-client.ts -> cipher.worker.ts
 *                                 -> classical.ts: Caesar / Rail Fence
 *                                 + SHA-256 fingerprint
 *    - createSpxRecoveryNote()    recovery.ts: the plain-text note that holds
 *                                 the Caesar key and rail count
 *
 *  Both modes
 *    - downloadBlob() / SPX_MIME_TYPE   save the finished .spx file
 *    - crypto.randomUUID()              just an ID for the history entry;
 *                                       not used for security
 *
 * FLOW: pick file -> choose mode -> password or key -> onSubmit builds the
 * request -> worker encrypts -> result page offers the .spx download.
 * ============================================================================
 */
"use client"

import {
  ChevronRight,
  Copy,
  Download,
  FileLock2,
  RefreshCw,
  Wand2,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useRouter } from "next/navigation"
import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { FileDropzone } from "@/components/sentrypix/file-dropzone"
import { Hint } from "@/components/sentrypix/ui"
import {
  ErrorAlert,
  FieldError,
  fileIcon,
  PasswordInput,
  Reveal,
  Segmented,
  SelectedFile,
  StageProgress,
  Steps,
  StrengthMeter,
} from "@/components/sentrypix/workflow-parts"
import { Button } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { generateCaesarKey } from "@/lib/sentrypix/crypto"
import { downloadBlob } from "@/lib/sentrypix/downloads"
import {
  baseName,
  formatBytes,
  inspectFile,
  sanitizeFileName,
} from "@/lib/sentrypix/files"
import {
  generateStrongPassword,
  passwordStrength,
} from "@/lib/sentrypix/password"
import { createSpxRecoveryNote } from "@/lib/sentrypix/recovery"
import {
  SPX_MIME_TYPE,
  type ClassicalAlgorithm,
} from "@/lib/sentrypix/spx-package"
import {
  encryptClassicalInWorker,
  encryptSecureInWorker,
} from "@/lib/sentrypix/worker-client"
import { useHistoryStore } from "@/stores/history-store"
import { useSettingsStore } from "@/stores/settings-store"
import { useEncryptionStore } from "@/stores/workflow-store"

type Mode = "secure" | "classical"
type FormValues = {
  outputName: string
  password: string
  confirmPassword: string
  algorithm: ClassicalAlgorithm
  key: number
  rails: number
}
type SelectedFile = {
  file: File
  bytes: Uint8Array
  mimeType: string
  extension: string
  width?: number
  height?: number
  previewUrl?: string
}

// Validation schemas
const secureSchema = z
  .object({
    outputName: z.string().max(120),
    password: z
      .string()
      .min(12, "Use at least 12 characters for the password."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  })
// Classical encryption schema
const classicalOutput = { outputName: z.string().max(120) }
const caesarKey = z.coerce.number<number>().int().min(1).max(255)
const railCount = z.coerce.number<number>().int().min(2).max(10)
const classicalSchema = z.discriminatedUnion("algorithm", [
  z.object({
    ...classicalOutput,
    algorithm: z.literal("CAESAR"),
    key: caesarKey,
  }),
  z.object({
    ...classicalOutput,
    algorithm: z.literal("RAIL_FENCE"),
    rails: railCount,
  }),
  z.object({
    ...classicalOutput,
    algorithm: z.literal("CAESAR_RAIL_FENCE"),
    key: caesarKey,
    rails: railCount,
  }),
])

export function EncryptionWorkflow() {
  const router = useRouter()
  const settings = useSettingsStore()
  const addHistory = useHistoryStore((state) => state.add)
  const { stage, setStage, setResult, reset } = useEncryptionStore()
  const mode = useEncryptionStore((state) => state.mode)
  const setMode = useEncryptionStore((state) => state.setMode)
  const [selected, setSelected] = React.useState<SelectedFile | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [pendingValues, setPendingValues] = React.useState<FormValues | null>(
    null
  )
  const [showPassword, setShowPassword] = React.useState(false)
  const [shake, setShake] = React.useState(0)
  const form = useForm<FormValues>({
    defaultValues: {
      outputName: "",
      password: "",
      confirmPassword: "",
      algorithm: "CAESAR_RAIL_FENCE",
      key: 47,
      rails: settings.defaultRails,
    },
  })
  const password = useWatch({ control: form.control, name: "password" }) ?? ""
  const algorithm = useWatch({ control: form.control, name: "algorithm" })
  const setClassicalAlgorithm = useEncryptionStore(
    (state) => state.setClassicalAlgorithm
  )
  React.useEffect(() => {
    if (algorithm) setClassicalAlgorithm(algorithm)
  }, [algorithm, setClassicalAlgorithm])

  React.useEffect(() => {
    if (settings.generateKeyAutomatically)
      form.setValue("key", generateCaesarKey())
  }, [form, settings.generateKeyAutomatically])
  React.useEffect(
    () => () => {
      if (selected?.previewUrl) URL.revokeObjectURL(selected.previewUrl)
    },
    [selected]
  )

  async function selectFile(file: File): Promise<void> {
    setError(null)
    try {
      if (file.size === 0) throw new Error("The selected file is empty.")
      if (file.size > settings.maxFileSizeMb * 1024 * 1024)
        throw new Error("This file exceeds the configured file-size limit.")
      const inspected = await inspectFile(
        file,
        settings.maxFileSizeMb * 1024 * 1024
      )
      setSelected({
        file,
        ...inspected,
        previewUrl: inspected.width ? URL.createObjectURL(file) : undefined,
      })
      form.setValue(
        "outputName",
        mode === "secure" ? "sentrypix-protected-file" : baseName(file.name)
      )
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "This browser could not read the selected file."
      )
    }
  }

  function selectMode(nextMode: Mode): void {
    setMode(nextMode)
    form.clearErrors()
    if (selected)
      form.setValue(
        "outputName",
        nextMode === "secure"
          ? "sentrypix-protected-file"
          : baseName(selected.file.name)
      )
  }

  const submit = form.handleSubmit(async (values) => {
    if (!selected || busy) return
    form.clearErrors()
    const validation =
      mode === "secure"
        ? secureSchema.safeParse(values)
        : classicalSchema.safeParse(values)
    if (!validation.success) {
      for (const issue of validation.error.issues) {
        const field = issue.path[0]
        if (typeof field === "string" && field in values)
          form.setError(field as keyof FormValues, { message: issue.message })
      }
      return
    }
    if (mode === "classical" && settings.showSaveConfirmation) {
      setPendingValues(values)
      return
    }
    await begin(values)
  })

  async function begin(values: FormValues): Promise<void> {
    if (!selected || busy) return
    setPendingValues(null)
    setBusy(true)
    setError(null)
    reset()
    setStage("reading")
    const outputBase = sanitizeFileName(
      values.outputName ||
        (mode === "secure"
          ? "sentrypix-protected-file"
          : baseName(selected.file.name)),
      "sentrypix-file"
    )
    const encryptedFileName = `${outputBase}.spx`
    try {
      const details = {
        originalFileName: selected.file.name,
        originalMimeType: selected.mimeType,
        originalExtension: selected.extension,
        ...(selected.width && selected.height
          ? { width: selected.width, height: selected.height }
          : {}),
      }
// AES-256 GCM Encryption Algorithm Function
      const response =
        mode === "secure"
          ? await encryptSecureInWorker(
              selected.bytes,
              values.password,
              details,
              setStage
            )
          : await encryptClassicalInWorker(
              selected.bytes,
              values.algorithm,
              values.key,
              values.rails,
              details,
              setStage
            )
      const packageBlob = new Blob([response.packageBytes], {
        type: SPX_MIME_TYPE,
      })
      const note =
        mode === "classical"
          ? createSpxRecoveryNote(
              encryptedFileName,
              values.algorithm,
              values.key,
              values.rails,
              settings.recoveryMetadata
            )
          : null
      setResult({
        packageBlob,
        ...(note
          ? {
              recoveryBlob: new Blob([JSON.stringify(note, null, 2)], {
                type: "application/json",
              }),
              recoveryFileName: `${outputBase}.spx-key.json`,
              key: values.key,
              rails: values.rails,
            }
          : {}),
        encryptedFileName,
        originalFileName: selected.file.name,
        originalSize: selected.file.size,
        encryptedSize: packageBlob.size,
        mode,
        algorithm: mode === "secure" ? "AES-256-GCM" : values.algorithm,
        durationMs: response.durationMs,
        ...(response.checksum ? { checksum: response.checksum } : {}),
        integrityVerified: true,
      })
      if (settings.storeHistory)
        addHistory({
          id: crypto.randomUUID(),
          fileName: selected.file.name,
          operation: "encrypt",
          mode,
          fileSize: selected.file.size,
          durationMs: response.durationMs,
          integrityStatus: "verified",
          status: "completed",
          createdAt: new Date().toISOString(),
        })
      form.setValue("password", "")
      form.setValue("confirmPassword", "")
      router.push("/encrypt/result")
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "This browser could not encrypt the file."
      setError(message)
      setShake((value) => value + 1)
      if (settings.storeHistory)
        addHistory({
          id: crypto.randomUUID(),
          fileName: selected.file.name,
          operation: "encrypt",
          mode,
          fileSize: selected.file.size,
          durationMs: 0,
          integrityStatus: "failed",
          status: "failed",
          createdAt: new Date().toISOString(),
        })
    } finally {
      setBusy(false)
    }
  }

  function downloadPendingNote(values: FormValues): void {
    if (!selected) return
    const base = sanitizeFileName(
      values.outputName || baseName(selected.file.name),
      "sentrypix-file"
    )
    const note = createSpxRecoveryNote(
      `${base}.spx`,
      values.algorithm,
      values.key,
      values.rails,
      settings.recoveryMetadata
    )
    downloadBlob(
      new Blob([JSON.stringify(note, null, 2)], { type: "application/json" }),
      `${base}.spx-key.json`
    )
  }

  const confirmPassword =
    useWatch({ control: form.control, name: "confirmPassword" }) ?? ""
  const passwordsMatch = password.length >= 12 && password === confirmPassword
  const errors = form.formState.errors

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl" noValidate>
      <div className="mb-5">
        <Steps steps={["File", "Protect", "Done"]} current={selected ? 1 : 0} />
      </div>
      <div className="surface-card space-y-5">
        <Segmented
          id="encrypt-mode"
          label="Encryption mode"
          value={mode}
          onChange={selectMode}
          options={[
            { value: "secure", label: "Secure", badge: "Recommended" },
            // { value: "classical", label: "Classical" },
          ]}
        />
        {/* <Reveal show={mode === "classical"}>
          <Hint tone="warning">Learning mode. Not for sensitive files.</Hint>
        </Reveal> */}

        <AnimatePresence mode="wait" initial={false}>
          {!selected ? (
            <FileDropzone
              key="dropzone"
              accept="*/*"
              title="Choose a file to encrypt"
              description={`any file up to ${settings.maxFileSizeMb} MB`}
              onFile={(file) => void selectFile(file)}
              disabled={busy}
            />
          ) : (
            <SelectedFile
              key="file"
              name={selected.file.name}
              meta={`${formatBytes(selected.file.size)} · ${selected.mimeType}`}
              icon={fileIcon(selected.file.name, selected.mimeType)}
              onRemove={() => setSelected(null)}
              disabled={busy}
            />
          )}
        </AnimatePresence>

        <Reveal show={Boolean(selected)}>
          <fieldset disabled={busy} className="space-y-5 pt-1">
            {mode === "secure" ? (
              <div className="space-y-4">
                <div>
                  <label className="label" htmlFor="secure-password">
                    Password
                  </label>
                  <PasswordInput
                    id="secure-password"
                    autoComplete="new-password"
                    placeholder="At least 12 characters"
                    visible={showPassword}
                    onToggleVisible={() => setShowPassword((value) => !value)}
                    aria-invalid={Boolean(errors.password)}
                    {...form.register("password")}
                    actions={
                      <>
                        {password && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Copy password"
                            onClick={() => {
                              void navigator.clipboard
                                ?.writeText(password)
                                .then(() => toast.success("Password copied"))
                            }}
                          >
                            <Copy />
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Generate strong password"
                          title="Generate strong password"
                          onClick={() => {
                            const generated = generateStrongPassword()
                            form.setValue("password", generated, {
                              shouldValidate: true,
                            })
                            form.setValue("confirmPassword", generated, {
                              shouldValidate: true,
                            })
                            setShowPassword(true)
                          }}
                        >
                          <Wand2 />
                        </Button>
                      </>
                    }
                  />
                  <StrengthMeter
                    strength={password ? passwordStrength(password) : "empty"}
                  />
                  <FieldError message={errors.password?.message} />
                </div>
                <div>
                  <label className="label" htmlFor="confirm-password">
                    Confirm password
                  </label>
                  <PasswordInput
                    id="confirm-password"
                    autoComplete="new-password"
                    visible={showPassword}
                    onToggleVisible={() => setShowPassword((value) => !value)}
                    valid={passwordsMatch}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    {...form.register("confirmPassword")}
                  />
                  <FieldError message={errors.confirmPassword?.message} />
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label" htmlFor="classical-algorithm">
                    Algorithm
                  </label>
                  <select
                    id="classical-algorithm"
                    className="field"
                    {...form.register("algorithm")}
                  >
                    <option value="CAESAR">Caesar</option>
                    <option value="RAIL_FENCE">Rail Fence</option>
                    <option value="CAESAR_RAIL_FENCE">
                      Caesar + Rail Fence
                    </option>
                  </select>
                </div>
                {algorithm !== "RAIL_FENCE" && (
                  <div>
                    <label className="label" htmlFor="caesar-key">
                      Caesar key
                    </label>
                    <div className="relative">
                      <input
                        id="caesar-key"
                        type="number"
                        min="1"
                        max="255"
                        className="field pr-11 font-mono"
                        aria-invalid={Boolean(errors.key)}
                        {...form.register("key", { valueAsNumber: true })}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="absolute top-1.5 right-1.5"
                        aria-label="Generate Caesar key"
                        onClick={() =>
                          form.setValue("key", generateCaesarKey())
                        }
                      >
                        <RefreshCw />
                      </Button>
                    </div>
                    <FieldError message={errors.key?.message} />
                  </div>
                )}
                {algorithm !== "CAESAR" && (
                  <div>
                    <label className="label" htmlFor="rail-rails">
                      Rails
                    </label>
                    <select
                      id="rail-rails"
                      className="field"
                      {...form.register("rails", { valueAsNumber: true })}
                    >
                      {Array.from({ length: 9 }, (_, index) => index + 2).map(
                        (value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                )}
              </div>
            )}

            <details className="group">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
                <ChevronRight className="size-4 transition-transform group-open:rotate-90" />
                Options
              </summary>
              <div className="mt-3">
                <label className="label" htmlFor="output-name">
                  Output filename
                </label>
                <div className="flex items-center rounded-xl border border-input bg-background focus-within:border-ring focus-within:ring-4 focus-within:ring-ring/15 dark:bg-input/20">
                  <input
                    id="output-name"
                    className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-sm outline-none"
                    {...form.register("outputName")}
                    aria-invalid={Boolean(errors.outputName)}
                  />
                  <span className="pr-3.5 font-mono text-sm text-muted-foreground">
                    .spx
                  </span>
                </div>
                <FieldError message={errors.outputName?.message} />
              </div>
            </details>
          </fieldset>
        </Reveal>

        <ErrorAlert message={error} shakeKey={shake} />

        <AnimatePresence mode="wait" initial={false}>
          {busy ? (
            <StageProgress
              key="progress"
              stages={
                mode === "secure"
                  ? ["reading", "deriving-key", "encrypting", "packaging"]
                  : ["reading", "hashing", "verifying"]
              }
              current={stage}
            />
          ) : (
            <motion.div
              key="submit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Button
                type="submit"
                size="lg"
                disabled={!selected}
                className="w-full"
              >
                <FileLock2 /> Encrypt file
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Dialog
        open={Boolean(pendingValues)}
        onClose={() => setPendingValues(null)}
        title="Save your recovery values"
        description="They aren’t stored in the package. You’ll need them to decrypt."
      >
        {pendingValues && (
          <>
            <div className="grid grid-cols-2 gap-2">
              {pendingValues.algorithm !== "RAIL_FENCE" && (
                <div className="rounded-xl border bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Caesar key</p>
                  <p className="font-mono text-xl font-semibold">
                    {pendingValues.key}
                  </p>
                </div>
              )}
              {pendingValues.algorithm !== "CAESAR" && (
                <div className="rounded-xl border bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Rails</p>
                  <p className="font-mono text-xl font-semibold">
                    {pendingValues.rails}
                  </p>
                </div>
              )}
            </div>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => downloadPendingNote(pendingValues)}
              >
                <Download /> Download note
              </Button>
              <Button
                type="button"
                onClick={() => {
                  if (pendingValues) void begin(pendingValues)
                }}
              >
                Saved · Continue
              </Button>
            </div>
          </>
        )}
      </Dialog>
    </form>
  )
}
