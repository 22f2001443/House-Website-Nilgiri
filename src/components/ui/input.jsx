import * as React from "react"
import { cva } from "class-variance-authority"
import { Check, Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/*
 * Glass text field. An <input> can't carry the glass rim (no ::before on
 * replaced elements), so the pill is a wrapper and the input sits inside it.
 * `className` styles the pill, `inputClassName` the input; every other prop
 * goes to the <input>.
 */
const inputShellVariants = cva(
  "glass relative flex min-w-0 items-center rounded-full text-ink focus-within:shadow-[0_0_0_3px_rgba(36,87,232,.45),0_10px_20px_-10px_rgba(45,55,95,.26)]",
  {
    variants: {
      size: {
        sm: "rim-thin min-h-11 gap-2.5 py-1 pl-4 pr-1 text-sm",
        default: "rim-thin min-h-12 gap-2.5 py-1 pl-[18px] pr-1 text-[15px]",
        lg: "rim-thick h-14 gap-3 pl-5 pr-1.5 text-lg",
      },
    },
    defaultVariants: { size: "default" },
  }
)

function Input({ className, inputClassName, size, leading, trailing, type = "text", ...props }) {
  return (
    <div data-slot="input" className={cn(inputShellVariants({ size }), className)}>
      {leading}
      <input
        type={type}
        className={cn(
          "min-w-0 flex-1 border-0 bg-transparent py-1.5 font-ui text-[length:inherit] text-ink outline-none placeholder:text-ink-4 [&::-webkit-search-cancel-button]:appearance-none",
          inputClassName
        )}
        {...props}
      />
      {trailing}
    </div>
  )
}

/*
 * Search pill: magnifier, field, blue gloss submit. A real <form role="search">
 * with a visually hidden label.
 */
function SearchField({
  className,
  size = "default",
  label = "Search",
  placeholder,
  value,
  defaultValue,
  onValueChange,
  onSubmit,
  id,
  name = "q",
}) {
  const autoId = React.useId()
  const inputId = id ?? `search-${autoId}`
  const iconSize = size === "lg" ? 22 : size === "sm" ? 16 : 18
  const buttonSize = size === "lg" ? "icon-lg" : size === "sm" ? "icon-sm" : "icon"

  return (
    <form
      role="search"
      className={cn("min-w-0", className)}
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        onSubmit?.(String(data.get(name) ?? ""))
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <Input
        id={inputId}
        name={name}
        type="search"
        size={size}
        placeholder={placeholder}
        value={value}
        defaultValue={defaultValue}
        onChange={onValueChange ? (event) => onValueChange(event.target.value) : undefined}
        leading={<Search aria-hidden="true" size={iconSize} strokeWidth={2} className="shrink-0 text-ink-2" />}
        trailing={
          <Button type="submit" variant="blue" size={buttonSize} aria-label={label}>
            <Check aria-hidden="true" size={size === "lg" ? 20 : size === "sm" ? 16 : 18} strokeWidth={2.6} />
          </Button>
        }
      />
    </form>
  )
}

export { Input, SearchField }
