import * as React from "react"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Liquid glass card.
 *   panel   frosted, more opaque: cards that carry text (default)
 *   glass   clear glass with the iridescent rim: modal-like cards, controls
 */
const cardVariants = cva("relative flex min-w-0 flex-col text-ink", {
  variants: {
    variant: {
      panel: "glass-panel",
      glass: "glass rim-heavy",
    },
    radius: {
      md: "rounded-[22px]",
      lg: "rounded-[26px]",
      xl: "rounded-[30px]",
      "2xl": "rounded-[34px]",
    },
    padding: {
      none: "p-0",
      frame: "p-2",
      sm: "p-4",
      default: "p-[18px]",
      lg: "p-6",
    },
  },
  defaultVariants: {
    variant: "panel",
    radius: "lg",
    padding: "default",
  },
})

/* `as` picks the element: article for an event, figure for a photo, aside … */
function Card({ className, variant, radius, padding, as = "div", ...props }) {
  const Comp = as
  return (
    <Comp
      data-slot="card"
      className={cn(cardVariants({ variant, radius, padding, className }))}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }) {
  return <div data-slot="card-header" className={cn("flex flex-col gap-1.5", className)} {...props} />
}

function CardTitle({ className, as = "h3", ...props }) {
  const Comp = as
  return (
    <Comp
      data-slot="card-title"
      className={cn("m-0 font-display text-[17px] font-semibold leading-snug text-ink", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }) {
  return (
    <p
      data-slot="card-description"
      className={cn("m-0 text-sm leading-relaxed text-ink-3", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }) {
  return <div data-slot="card-content" className={cn("flex flex-col gap-3", className)} {...props} />
}

function CardFooter({ className, ...props }) {
  return <div data-slot="card-footer" className={cn("mt-auto flex items-center gap-3", className)} {...props} />
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter }
