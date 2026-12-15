import { LearnTabs } from "@/components/sentrypix/learn-tabs"

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <LearnTabs />
      {children}
    </>
  )
}
