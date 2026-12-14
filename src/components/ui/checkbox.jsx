import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

/* Pearl square; checked, it turns the switch's green gloss with a white tick. */
function Checkbox({ className, ...props }) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative grid size-5 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-white/80 p-0 text-white outline-none shadow-[0_0_0_1px_rgba(255,255,255,.95),0_4px_8px_-4px_rgba(45,55,95,.35),inset_0_1px_2px_rgba(45,55,95,.16)] transition-[background,box-shadow] duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-55 data-[state=checked]:gloss-on",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator">
        <Check aria-hidden="true" size={14} strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
