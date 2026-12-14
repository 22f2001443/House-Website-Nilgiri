import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Liquid glass button.
 *   red | blue | purple   candy gloss: primary actions (Join, Search, Connect)
 *   glass                 clear glass pill: secondary actions
 *   ghost                 bare text, glass on hover: nav links
 *   tile | tile-peach     square icon tile (Share card)
 */
const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-full border-0 font-ui font-medium leading-tight no-underline transition-[transform,filter,background-color,color] duration-200 select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-55 aria-disabled:pointer-events-none aria-disabled:opacity-55 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        red: "gloss gloss-red text-white hover:-translate-y-px hover:text-white hover:brightness-103 hover:saturate-108 active:translate-y-0 active:brightness-97",
        blue: "gloss gloss-blue text-white hover:-translate-y-px hover:text-white hover:brightness-103 hover:saturate-108 active:translate-y-0 active:brightness-97",
        purple: "gloss gloss-purple text-white hover:-translate-y-px hover:text-white hover:brightness-103 hover:saturate-108 active:translate-y-0 active:brightness-97",
        glass: "glass rim-thick font-semibold text-ink hover:-translate-y-px hover:text-ink active:translate-y-0",
        ghost: "bg-transparent text-ink-2 hover:bg-white/55 hover:text-ink",
        tile: "glass-tile rounded-[14px] text-ink hover:-translate-y-px active:translate-y-0",
        "tile-peach": "glass-tile glass-tile-peach rounded-[14px] text-ink hover:-translate-y-px active:translate-y-0",
      },
      size: {
        sm: "h-9 gap-2 px-4 text-[13px]",
        default: "h-10 gap-2 px-5 text-sm",
        lg: "h-11 px-6 text-[15px]",
        xl: "h-14 px-8 text-lg",
        icon: "size-10 p-0",
        "icon-sm": "size-9 p-0",
        "icon-lg": "size-11 p-0",
        tile: "size-12 p-0",
      },
    },
    compoundVariants: [
      { variant: "glass", size: "sm", className: "rim-thin" },
    ],
    defaultVariants: {
      variant: "glass",
      size: "default",
    },
  }
)

function Button({ className, variant, size, asChild = false, type, ...props }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...(asChild ? {} : { type: type ?? "button" })}
      {...props}
    />
  )
}

export { Button }
