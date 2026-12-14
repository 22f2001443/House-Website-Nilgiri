import * as React from "react"
import { Slot, Slottable } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Glass chip. `dot` adds a status light: live (green) or away (orange).
 * `tone="solid"` is the more opaque fill used on top of photos.
 */
const badgeVariants = cva(
  "glass rim-thin relative inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full font-ui font-medium text-ink",
  {
    variants: {
      size: {
        sm: "px-2.5 py-1 text-xs",
        default: "px-3 py-1.5 text-[13px]",
        lg: "gap-2 py-1.5 pl-2.5 pr-3.5 text-[13px] text-ink-2",
      },
      tone: {
        clear: "",
        solid: "[--glass-fill:rgba(255,255,255,.8)]",
      },
    },
    defaultVariants: { size: "sm", tone: "clear" },
  }
)

const dotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    dot: { live: "bg-live", away: "bg-away" },
  },
})

function Badge({ className, size, tone, dot, asChild = false, children, ...props }) {
  const Comp = asChild ? Slot : "span"
  /* Slot takes one child: Slottable marks it, so the dot is placed inside the
     asChild element (a link, say) rather than beside it. */
  return (
    <Comp data-slot="badge" className={cn(badgeVariants({ size, tone }), className)} {...props}>
      {dot ? <span aria-hidden="true" className={cn(dotVariants({ dot }), size === "lg" && "size-2")} /> : null}
      <Slottable>{children}</Slottable>
    </Comp>
  )
}

export { Badge }
