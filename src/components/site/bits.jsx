import * as React from "react"
import { Leaf } from "lucide-react"

import { cn } from "@/lib/utils"
import { dayOfMonth, monthShort } from "@/api/public"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"

/* Frosted calendar tile: big day, small month. */
function DateTile({ date, size = "default", className }) {
  const lg = size === "lg"
  return (
    <div
      className={cn(
        "glass-panel shrink-0 py-1.5 text-center",
        lg ? "w-16 rounded-[18px] py-2" : "w-14 rounded-2xl",
        className
      )}
    >
      <div className={cn("font-display font-bold leading-tight text-ink", lg ? "text-[22px]" : "text-lg")}>
        {dayOfMonth(date)}
      </div>
      <div className={cn("font-semibold tracking-[.08em] text-ink-3", lg ? "text-[11px]" : "text-[10px]")}>
        {monthShort(date)}
      </div>
    </div>
  )
}

/* Online / Offline / Hybrid chip with its status light. */
function ModeBadge({ event, size = "sm", className }) {
  if (!event?.mode) return null
  return (
    <Badge size={size} dot={event.modeKey === "offline" ? "away" : "live"} className={className}>
      {event.mode}
    </Badge>
  )
}

/* A photograph in a glass frame with a frosted caption. */
function PhotoCard({ src, alt, title, subtitle, height = "h-[260px]", className, imgClassName, children }) {
  return (
    <Card as="figure" padding="frame" className={cn("m-0", className)}>
      <div className={cn("relative overflow-hidden rounded-[20px] bg-[#D9E1EA]", height)}>
        <img src={src} alt={alt} loading="lazy" className={cn("block size-full object-cover", imgClassName)} />
        {title ? (
          <figcaption className="glass-panel absolute inset-x-2 bottom-2 rounded-2xl px-3.5 py-2.5 [--panel-fill:rgba(255,255,255,.76)]">
            <div className="font-display text-sm font-semibold text-ink">{title}</div>
            {subtitle ? <div className="text-xs text-ink-3">{subtitle}</div> : null}
          </figcaption>
        ) : null}
        {children}
      </div>
    </Card>
  )
}

/* The quiet-forest message, in glass. */
function EmptyState({ title, titleId, children, action, icon = Leaf, headingLevel = "h3", className }) {
  const Heading = headingLevel
  const Icon = icon
  return (
    <Card radius="xl" padding="none" className={cn("px-6 py-8 text-center [--panel-fill:rgba(255,255,255,.6)]", className)}>
      <div className="glass-panel mx-auto grid size-12 place-items-center rounded-[18px] text-leaf [--panel-fill:rgba(214,246,229,.9)]">
        <Icon aria-hidden="true" size={22} strokeWidth={2} />
      </div>
      {title ? (
        <Heading id={titleId} className="mt-3.5 font-display text-xl font-semibold text-ink">
          {title}
        </Heading>
      ) : null}
      {children ? <p className="mx-auto mt-1.5 max-w-[440px] text-[15px] text-ink-3">{children}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </Card>
  )
}

/* Placeholder card shown while data loads. */
function CardSkeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn("glass-panel min-h-[200px] animate-pulse rounded-[26px] [--panel-fill:rgba(255,255,255,.5)]", className)}
    />
  )
}

export { DateTile, ModeBadge, PhotoCard, EmptyState, CardSkeleton }
