import { cn } from "@/lib/utils"

type CBlockProps = {
  className?: string
  children: React.ReactNode
  mobile?: string
  tablet?: string
  desktop?: string
}

function addPrefix(classes: string | undefined, prefix: string): string {
  if (!classes) return ""
  return classes
    .split(" ")
    .map(cls => `${prefix}:${cls}`)
    .join(" ")
}

export function CBlock({
  className,
  children,
  mobile,
  tablet,
  desktop
}: CBlockProps) {
  return (
    <div
      className={cn(
        className,
        mobile,
        tablet && addPrefix(tablet, "md"),
        desktop && addPrefix(desktop, "lg"),
      )}
    >
      {children}
    </div>
  )
}