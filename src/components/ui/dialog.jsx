import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { cva } from "class-variance-authority"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

function Dialog(props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger(props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal(props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose(props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({ className, ...props }) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-[1000] bg-[rgba(30,38,60,.28)] backdrop-blur-[10px] data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out",
        className
      )}
      {...props}
    />
  )
}

/* Clear glass sheet with a violet glow along the bottom edge (the "Modal"
   on the components board). The round glass button top-right closes it. */
const dialogContentVariants = cva(
  "glass rim-heavy fixed left-1/2 top-1/2 z-[1001] flex max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-[30px] font-ui text-ink outline-none [--glass-fill:radial-gradient(95%_38%_at_50%_100%,rgba(150,105,255,.2),rgba(150,105,255,0)_72%),linear-gradient(180deg,rgba(255,255,255,.88),rgba(244,246,251,.8))] data-[state=open]:animate-glass-in data-[state=closed]:animate-glass-out",
  {
    variants: {
      size: {
        sm: "max-w-[380px] p-5",
        default: "max-w-[500px] p-6",
        lg: "max-w-[820px] p-2.5",
      },
    },
    defaultVariants: { size: "default" },
  }
)

function DialogContent({ className, size, children, showCloseButton = true, ...props }) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(dialogContentVariants({ size }), className)}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            aria-label="Close"
            className="glass rim-thick absolute right-4 top-4 z-10 grid size-9 cursor-pointer place-items-center rounded-full border-0 text-ink outline-none [--glass-fill:rgba(255,255,255,.5)] hover:[--glass-fill:rgba(255,255,255,.8)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
          >
            <X aria-hidden="true" size={16} strokeWidth={2.2} />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-1.5 pr-12", className)} {...props} />
}

function DialogFooter({ className, ...props }) {
  return <div data-slot="dialog-footer" className={cn("mt-auto flex flex-wrap gap-2.5 pt-5", className)} {...props} />
}

function DialogTitle({ className, ...props }) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("m-0 font-display text-xl font-semibold leading-tight text-ink", className)}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("m-0 text-[15px] leading-relaxed text-ink-3", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
