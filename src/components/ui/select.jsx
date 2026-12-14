import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { cva } from "class-variance-authority"
import { Check, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

function Select(props) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup(props) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue(props) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

const selectTriggerVariants = cva(
  "glass rim-thin relative inline-flex cursor-pointer items-center justify-between rounded-full border-0 font-ui text-ink outline-none select-none focus-visible:shadow-[0_0_0_3px_rgba(36,87,232,.45),0_10px_20px_-10px_rgba(45,55,95,.26)] data-[placeholder]:text-ink-3 [&_svg]:shrink-0",
  {
    variants: {
      size: {
        default: "min-h-11 gap-5 py-2 pl-4 pr-3.5 text-sm font-medium",
        lg: "rim-thick h-14 gap-6 pl-6 pr-5 text-lg",
      },
    },
    defaultVariants: { size: "default" },
  }
)

function SelectTrigger({ className, size, children, ...props }) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(selectTriggerVariants({ size }), className)}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown aria-hidden="true" size={size === "lg" ? 20 : 16} strokeWidth={2} className="text-ink-2" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({ className, children, position = "popper", ...props }) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        sideOffset={10}
        /* keep the list clear of the fixed glass nav (about 64px tall) */
        collisionPadding={{ top: 76, bottom: 16, left: 16, right: 16 }}
        className={cn(
          "glass-panel relative z-[1100] max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-[20px] p-1.5 font-ui text-ink [--panel-fill:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.78))] data-[state=open]:animate-pop-in",
          className
        )}
        {...props}
      >
        <SelectPrimitive.Viewport className="flex max-h-[inherit] flex-col gap-0.5">{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({ className, ...props }) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-3.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[.1em] text-ink-4", className)}
      {...props}
    />
  )
}

function SelectItem({ className, children, ...props }) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex min-h-9 cursor-pointer items-center rounded-xl py-1.5 pl-9 pr-3.5 text-sm font-medium text-ink-2 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-white/90 data-[highlighted]:text-ink data-[highlighted]:shadow-[0_0_0_1px_rgba(255,255,255,.95),0_6px_12px_-8px_rgba(45,55,95,.35)] data-[state=checked]:text-ink",
        className
      )}
      {...props}
    >
      <span className="absolute left-3 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check aria-hidden="true" size={16} strokeWidth={2.6} className="text-focus" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({ className, ...props }) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("mx-3 my-1 h-px bg-ink/10", className)}
      {...props}
    />
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
