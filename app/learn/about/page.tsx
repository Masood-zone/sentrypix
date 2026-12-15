import type { Metadata } from "next"
import Image from "next/image"

import { FadeIn } from "@/components/motion"
import { PageHero } from "@/components/sentrypix/ui"
import { createPageMetadata, siteConfig } from "@/lib/seo"

export const metadata: Metadata = createPageMetadata({
  title: "About SentryPix",
  description:
    "SentryPix is a final-year project: browser-based file encryption that evolved from CipherPix.",
  path: "/learn/about",
})

const stack = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Web Crypto",
  "Web Workers",
  "Zustand",
  "Zod",
  "Vitest",
]

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="About"
        description="A final-year software project on protecting files before transfer."
      />
      <section className="page-container grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <FadeIn className="surface-card flex items-center gap-5">
          <Image
            src="/android-chrome-192x192.png"
            alt=""
            width={72}
            height={72}
            className="size-16 shrink-0 object-contain"
          />
          <div>
            <p className="text-sm font-medium">Project team</p>
            <ul className="mt-2 space-y-3">
              {siteConfig.authors.map((author) => (
                <li key={author.indexNumber}>
                  <p className="font-heading text-lg font-semibold">
                    {author.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {author.role} · Index {author.indexNumber}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </FadeIn>
        <FadeIn delay={0.08} className="surface-card">
          <p className="text-sm font-medium">Built with</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {stack.map((item) => (
              <span key={item} className="chip">
                {item}
              </span>
            ))}
          </div>
        </FadeIn>
      
      </section>
    </>
  )
}
