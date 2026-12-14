import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Gloss avatar: a candy-coloured orb with initials, or the person's photo
 * framed by the orb's rim. Radix shows the initials while the photo loads
 * and whenever it fails (expired links included).
 */
const avatarVariants = cva(
  "gloss relative flex shrink-0 select-none items-center justify-center rounded-full font-display font-semibold",
  {
    variants: {
      tone: {
        red: "gloss-red",
        blue: "gloss-blue",
        purple: "gloss-purple",
      },
      size: {
        default: "size-11 text-base",
        lg: "size-14 text-lg",
        xl: "size-20 text-2xl",
      },
    },
    defaultVariants: { tone: "blue", size: "default" },
  }
)

function Avatar({ className, tone, size, ...props }) {
  return (
    <AvatarPrimitive.Root data-slot="avatar" className={cn(avatarVariants({ tone, size }), className)} {...props} />
  )
}

function AvatarImage({ className, ...props }) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("absolute inset-[3px] z-[1] size-[calc(100%-6px)] rounded-full object-cover", className)}
      {...props}
    />
  )
}

function AvatarFallback({ className, ...props }) {
  return <AvatarPrimitive.Fallback data-slot="avatar-fallback" className={cn("leading-none", className)} {...props} />
}

export { Avatar, AvatarImage, AvatarFallback }
