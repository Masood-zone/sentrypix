"use client"

import { RotateCcw, Trash2 } from "lucide-react"
import { motion } from "motion/react"
import { useTheme } from "next-themes"
import * as React from "react"
import { toast } from "sonner"

import { FadeIn, spring } from "@/components/motion"
import { PageHero } from "@/components/sentrypix/ui"
import { Segmented } from "@/components/sentrypix/workflow-parts"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useHistoryStore } from "@/stores/history-store"
import {
  defaultSettings,
  type ThemePreference,
  useSettingsStore,
} from "@/stores/settings-store"

export default function SettingsPage() {
  const settings = useSettingsStore()
  const clearHistory = useHistoryStore((state) => state.clear)
  const { theme, setTheme } = useTheme()
  // next-themes only knows the stored theme in the browser, so wait for mount.
  const mounted = React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  )
  const activeTheme: ThemePreference =
    mounted && (theme === "dark" || theme === "system") ? theme : "light"
  function updateTheme(theme: ThemePreference) {
    settings.update({ theme })
    setTheme(theme)
  }
  return (
    <>
      <PageHero
        className="max-w-3xl"
        title="Settings"
        description="Saved in this browser."
      >
        <Button
          variant="ghost"
          onClick={() => {
            settings.reset()
            setTheme(defaultSettings.theme)
            toast.success("Settings reset")
          }}
        >
          <RotateCcw /> Reset
        </Button>
      </PageHero>
      <section className="page-container max-w-3xl space-y-6">
        <Group title="Appearance" delay={0}>
          <Item label="Theme">
            <div className="w-64">
              <Segmented
                id="theme"
                label="Color theme"
                value={activeTheme}
                onChange={updateTheme}
                options={[
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                  { value: "system", label: "Auto" },
                ]}
              />
            </div>
          </Item>
        </Group>

        <Group title="Files" delay={0.05}>
          <Item label="Max file size">
            <select
              aria-label="Maximum original file size"
              className="field h-9 w-28"
              value={settings.maxFileSizeMb}
              onChange={(event) =>
                settings.update({ maxFileSizeMb: Number(event.target.value) })
              }
            >
              <option value="5">5 MB</option>
              <option value="10">10 MB</option>
              <option value="20">20 MB</option>
            </select>
          </Item>
        </Group>

        <Group title="Classical mode" delay={0.1}>
          <Item label="Default rails">
            <select
              aria-label="Default Rail Fence rails"
              className="field h-9 w-28"
              value={settings.defaultRails}
              onChange={(event) =>
                settings.update({ defaultRails: Number(event.target.value) })
              }
            >
              {Array.from({ length: 9 }, (_, index) => index + 2).map(
                (value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                )
              )}
            </select>
          </Item>
          <Switch
            label="Random Caesar key"
            checked={settings.generateKeyAutomatically}
            onChange={(value) =>
              settings.update({ generateKeyAutomatically: value })
            }
          />
          <Switch
            label="Confirm recovery values first"
            checked={settings.showSaveConfirmation}
            onChange={(value) =>
              settings.update({ showSaveConfirmation: value })
            }
          />
          <Switch
            label="Name the package in recovery notes"
            checked={settings.recoveryMetadata}
            onChange={(value) => settings.update({ recoveryMetadata: value })}
          />
        </Group>

        <Group title="Privacy" delay={0.15}>
          <Switch
            label="Keep activity history"
            checked={settings.storeHistory}
            onChange={(value) => settings.update({ storeHistory: value })}
          />
          <Item label="History data">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                clearHistory()
                toast.success("History cleared")
              }}
            >
              <Trash2 /> Clear
            </Button>
          </Item>
        </Group>
      </section>
    </>
  )
}

function subscribeNoop() {
  return () => {}
}

function Group({
  title,
  delay,
  children,
}: {
  title: string
  delay: number
  children: React.ReactNode
}) {
  return (
    <FadeIn delay={delay}>
      <h2 className="mb-2 px-1 text-sm font-medium text-muted-foreground">
        {title}
      </h2>
      <div className="divide-y rounded-2xl border bg-card shadow-soft">
        {children}
      </div>
    </FadeIn>
  )
}

function Item({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </div>
  )
}

function Switch({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  const id = React.useId()
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
      <label htmlFor={id} className="cursor-pointer text-sm font-medium">
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200",
          checked ? "justify-end bg-primary" : "justify-start bg-input"
        )}
      >
        <motion.span
          layout
          transition={spring}
          className="size-5 rounded-full bg-white shadow-sm"
        />
      </button>
    </div>
  )
}
