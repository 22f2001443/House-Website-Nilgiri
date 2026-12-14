import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Glass text area. Like Input, the rim needs a wrapper (a <textarea> has no
 * ::before), so `className` styles the glass and every other prop goes to
 * the <textarea>.
 */
function Textarea({ className, textareaClassName, rows = 4, ...props }) {
  return (
    <div
      data-slot="textarea"
      className={cn(
        "glass rim-thin relative flex rounded-[20px] px-4 py-2.5 text-ink focus-within:shadow-[0_0_0_3px_rgba(36,87,232,.45),0_10px_20px_-10px_rgba(45,55,95,.26)]",
        className
      )}
    >
      <textarea
        rows={rows}
        className={cn(
          "min-h-20 w-full resize-y border-0 bg-transparent font-ui text-[15px] leading-relaxed text-ink outline-none placeholder:text-ink-4",
          textareaClassName
        )}
        {...props}
      />
    </div>
  )
}

export { Textarea }
