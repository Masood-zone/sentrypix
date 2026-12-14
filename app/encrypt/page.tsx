import type { Metadata } from "next"

import { EncryptionBadge } from "@/components/sentrypix/encryption-badge"
import { EncryptionWorkflow } from "@/components/sentrypix/encryption-workflow"
import { PageHero } from "@/components/sentrypix/ui"
import { createPageMetadata } from "@/lib/seo"

export const metadata: Metadata = createPageMetadata({
  title: "Encrypt a File",
  description:
    "Protect any confidential file locally with password-based AES-256-GCM, or explore classical ciphers in educational mode.",
  path: "/encrypt",
})

export default function EncryptPage() {
  return (
    <>
      <PageHero
        className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-0"
        title="Encrypt"
        badge={<EncryptionBadge />}
        description="Lock a file with a password. Nothing is uploaded."
      />
      <section className="page-container">
        <EncryptionWorkflow />
      </section>
    </>
  )
}
