import type { Metadata } from "next"

import { createPageMetadata } from "@/lib/seo"

export const metadata: Metadata = createPageMetadata({
  title: "Algorithm Explorer",
  description:
    "Interactive Caesar and Rail Fence demonstrations, compared with AES-256-GCM authenticated encryption.",
  path: "/learn/algorithms",
})

export default function AlgorithmsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
