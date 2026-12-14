import * as React from "react"

import { cn } from "@/lib/utils"

/* A public page: clears the fixed nav, sets the liquid glass type. */
function Page({ className, ...props }) {
  return (
    <main
      className={cn("w-full pb-8 pt-20 font-ui text-ink antialiased sm:pt-24", className)}
      {...props}
    />
  )
}

/* One band of a page, on the 1240px content column. */
function Section({ as = "section", className, ...props }) {
  const Comp = as
  return (
    <Comp
      className={cn("mx-auto w-full max-w-wrap overflow-visible px-4 py-8 sm:px-8 sm:py-10", className)}
      {...props}
    />
  )
}

function Eyebrow({ className, ...props }) {
  return (
    <p className={cn("m-0 text-xs font-semibold uppercase tracking-[.12em] text-leaf", className)} {...props} />
  )
}

/* Eyebrow + h2 on the left, an optional action on the right. */
function SectionHeading({ eyebrow, title, id, action, size = "default", className }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2
          id={id}
          className={cn(
            "m-0 font-display font-semibold text-ink",
            size === "sm"
              ? "text-2xl leading-tight"
              : "mt-1.5 text-[clamp(24px,2.6vw,32px)] leading-[1.15] tracking-[-.02em]"
          )}
        >
          {title}
        </h2>
      </div>
      {action}
    </div>
  )
}

/* The top of an inner page: eyebrow, h1, a line of lead text, then controls. */
function PageHeader({ eyebrow, title, lead, children, className }) {
  return (
    <Section className={cn("pb-4 pt-6 sm:pt-10", className)}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h1 className="mt-2 font-display text-[clamp(32px,4.2vw,48px)] font-bold leading-[1.05] tracking-[-.03em] text-ink">
        {title}
      </h1>
      {lead ? <p className="mt-2.5 max-w-[520px] text-base leading-relaxed text-ink-3">{lead}</p> : null}
      {children ? <div className="mt-6 flex flex-wrap items-center gap-3">{children}</div> : null}
    </Section>
  )
}

export { Page, Section, Eyebrow, SectionHeading, PageHeader }
