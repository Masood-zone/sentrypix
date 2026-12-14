"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  BookOpen,
  FileLock2,
  History,
  LockOpen,
  Menu,
  Moon,
  Settings,
  Sun,
  X,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useTheme } from "next-themes"
import * as React from "react"
import { Toaster } from "sonner"

import { ease, spring, useDialogFocus } from "@/components/motion"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navigation = [
  { href: "/encrypt", label: "Encrypt", icon: FileLock2 },
  { href: "/decrypt", label: "Decrypt", icon: LockOpen },
  { href: "/learn", label: "Learn", icon: BookOpen },
] as const

const utilities = [
  { href: "/history", label: "History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
] as const

function isActive(path: string, href: string) {
  return path === href || path.startsWith(`${href}/`)
}

function Brand() {
  return (
    <Link
      href="/"
      className="group flex items-center gap-2 font-heading text-lg font-semibold tracking-tight"
      aria-label="SentryPix home"
    >
      <Image
        src="/android-chrome-192x192.png"
        alt=""
        width={32}
        height={32}
        className="size-8 object-contain transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6"
      />
      SentryPix
    </Link>
  )
}

function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Toggle color theme"
    >
      <Sun className="hidden size-[1.1rem] dark:block" />
      <Moon className="size-[1.1rem] dark:hidden" />
    </Button>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const reduce = useReducedMotion()
  const [open, setOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const menuButton = React.useRef<HTMLButtonElement>(null)
  const panel = React.useRef<HTMLElement>(null)
  const close = React.useCallback(() => setOpen(false), [])
  useDialogFocus(open, panel, close)

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-lg focus:bg-card focus:p-3"
      >
        Skip to content
      </a>
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-300",
          scrolled && "border-border bg-background/80 backdrop-blur-xl"
        )}
      >
        <div className="page-container flex h-16 items-center justify-between gap-4">
          <Brand />
          <nav
            className="hidden items-center gap-1 rounded-full border bg-card/60 p-1 shadow-xs backdrop-blur md:flex"
            aria-label="Main navigation"
          >
            {navigation.map((item) => {
              const active = isActive(path, item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={reduce ? { duration: 0 } : spring}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </Link>
              )
            })}
          </nav>
          <div className="flex items-center gap-0.5">
            {utilities.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                title={item.label}
                aria-current={isActive(path, item.href) ? "page" : undefined}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "hidden md:inline-flex",
                  isActive(path, item.href) && "bg-accent text-foreground"
                )}
              >
                <item.icon className="size-[1.1rem]" />
              </Link>
            ))}
            <ThemeButton />
            <Button
              ref={menuButton}
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={open}
            >
              <Menu />
            </Button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 bg-[#0b1626]/50 backdrop-blur-sm md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={close}
          >
            <motion.nav
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="ml-auto flex h-full w-[min(85vw,20rem)] flex-col gap-1 border-l bg-card p-4 shadow-lift"
              initial={reduce ? false : { x: "100%" }}
              animate={{ x: 0 }}
              exit={reduce ? undefined : { x: "100%" }}
              transition={{ duration: 0.3, ease }}
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <Brand />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    close()
                    menuButton.current?.focus()
                  }}
                  aria-label="Close navigation menu"
                >
                  <X />
                </Button>
              </div>
              {[...navigation, ...utilities].map((item, index) => (
                <motion.div
                  key={item.href}
                  initial={reduce ? false : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + index * 0.04, ease }}
                >
                  <Link
                    href={item.href}
                    onClick={close}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-3 font-medium transition-colors",
                      isActive(path, item.href)
                        ? "bg-secondary text-secondary-foreground"
                        : "hover:bg-accent"
                    )}
                  >
                    <item.icon className="size-4.5 opacity-70" />
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main-content" className="flex-1">
        <motion.div
          key={path}
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease }}
        >
          {children}
        </motion.div>
      </main>
      <footer className="mt-16 border-t">
        <div className="page-container flex flex-col gap-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Brand />
            <span className="hidden sm:inline">·</span>
            <span>Runs entirely in your browser.</span>
          </div>
          <div className="flex flex-wrap gap-5">
            <Link className="hover:text-foreground" href="/learn">
              Learn
            </Link>
            <Link className="hover:text-foreground" href="/learn/security">
              Security
            </Link>
            <Link className="hover:text-foreground" href="/learn/about">
              About
            </Link>
          </div>
        </div>
      </footer>
      <Toaster richColors closeButton position="top-center" />
    </div>
  )
}
