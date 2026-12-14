import * as React from "react"
import * as SwitchPrimitive from "@radix-ui/react-switch"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

/* Green gloss track when on, inset glass track when off, pearl knob. */
const switchVariants = cva(
  "peer relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-0 p-0 outline-none transition-[background] duration-200 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-55 data-[state=checked]:gloss-on data-[state=unchecked]:glass-track",
  {
    variants: {
      size: {
        default: "h-7 w-12",
        lg: "h-9 w-[60px]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

const thumbVariants = cva(
  "glass-knob pointer-events-none block rounded-full transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none",
  {
    variants: {
      size: {
        default: "size-[22px] translate-x-[3px] data-[state=checked]:translate-x-[23px]",
        lg: "size-[30px] translate-x-[3px] data-[state=checked]:translate-x-[27px]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

function Switch({ className, size, ...props }) {
  return (
    <SwitchPrimitive.Root data-slot="switch" className={cn(switchVariants({ size }), className)} {...props}>
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className={thumbVariants({ size })} />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
