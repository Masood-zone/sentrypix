import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { FadeIn } from "@/components/motion"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <section className="page-container grid min-h-[65svh] place-items-center py-16">
      <FadeIn className="text-center">
        <Image
          src="/android-chrome-512x512.png"
          alt=""
          width={120}
          height={120}
          className="mx-auto size-24 object-contain opacity-90"
        />
        <p className="mt-6 font-mono text-sm text-muted-foreground">404</p>
        <h1 className="mt-1 text-3xl font-semibold">Page not found</h1>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/" className={buttonVariants()}>
            <ArrowLeft /> Home
          </Link>
          <Link
            href="/encrypt"
            className={buttonVariants({ variant: "outline" })}
          >
            Encrypt
          </Link>
          <Link
            href="/decrypt"
            className={buttonVariants({ variant: "outline" })}
          >
            Decrypt
          </Link>
        </div>
      </FadeIn>
    </section>
  )
}
