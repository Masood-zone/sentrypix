import type { Metadata } from "next"

import { DecryptionWorkflow } from "@/components/sentrypix/decryption-workflow"
import { PageHero } from "@/components/sentrypix/ui"
import { createPageMetadata } from "@/lib/seo"

export const metadata: Metadata = createPageMetadata({
  title: "Decrypt a File",
  description:
    "Restore a SentryPix .spx package with its password or classical recovery values, or open a legacy CipherPix .cpx file.",
  path: "/decrypt",
})

export default function DecryptPage() {
  return (
    <>
      <PageHero
        className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-0"
        title="Decrypt"
        description="Open a .spx package to restore the original file."
      />
      <section className="page-container">
        <DecryptionWorkflow />
      </section>
    </>
  )
}
