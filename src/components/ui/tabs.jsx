import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

import { cn } from "@/lib/utils"

function Tabs({ className, ...props }) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex flex-col gap-5", className)} {...props} />
}

/* A thin glass capsule holding the triggers. */
function TabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn("glass rim-thin relative inline-flex w-fit flex-wrap gap-0.5 rounded-full p-1", className)}
      {...props}
    />
  )
}

/* The active trigger rises out of the capsule as a white pill. */
function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex min-h-9 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-0 bg-transparent px-3.5 py-1.5 font-ui text-sm font-medium text-ink-3 outline-none transition-[background-color,color,box-shadow] duration-150 hover:bg-white/45 hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus data-[state=active]:bg-white/90 data-[state=active]:px-4 data-[state=active]:font-semibold data-[state=active]:text-ink data-[state=active]:shadow-[0_0_0_1px_rgba(255,255,255,.95),0_6px_12px_-8px_rgba(45,55,95,.35),inset_0_1.5px_0_#fff] motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("outline-none", className)} {...props} />
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
