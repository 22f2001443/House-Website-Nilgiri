import * as React from "react"
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group"

import { cn } from "@/lib/utils"

function RadioGroup({ className, ...props }) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />
}

/* Pearl well; when chosen, a green gloss ring with a soft glow. */
function RadioGroupItem({ className, ...props }) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "relative size-8 shrink-0 cursor-pointer rounded-full border-[3px] border-transparent bg-white/75 p-0 outline-none shadow-[0_0_0_1px_rgba(255,255,255,.95),0_6px_12px_-6px_rgba(45,55,95,.35),inset_0_2px_3px_rgba(45,55,95,.12)] transition-[border-color,box-shadow] duration-150 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-55 data-[state=checked]:border-[#1DB86B] data-[state=checked]:shadow-[0_6px_12px_-4px_rgba(27,184,107,.45),inset_0_2px_3px_rgba(0,90,45,.18)]",
        className
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator data-slot="radio-group-indicator" />
    </RadioGroupPrimitive.Item>
  )
}

export { RadioGroup, RadioGroupItem }
