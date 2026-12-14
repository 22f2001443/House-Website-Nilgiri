import * as React from "react"
import { CalendarDays, CalendarPlus, Clock, ExternalLink, ImageIcon, MapPin, Share2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { calendarUrl, longDate, shortDate } from "@/api/public"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardDescription, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import { DateTile, ModeBadge } from "@/components/site/bits"

const FALLBACK_POSTER = "/glass/shola-grassland.jpg"

/* Home page event card: date tile, mode, title, one line, details button. */
function EventCard({ event, onOpen, className }) {
  const meta = [event.category, event.modeKey === "offline" ? event.location : event.time].filter(Boolean)
  return (
    <Card as="article" className={cn("gap-3", className)}>
      <div className="flex items-start justify-between gap-3">
        <DateTile date={event.date} />
        <ModeBadge event={event} />
      </div>
      <CardTitle>{event.title}</CardTitle>
      {event.description ? <CardDescription className="line-clamp-2">{event.description}</CardDescription> : null}
      {meta.length ? <div className="text-[13px] text-ink-3">{meta.join(" · ")}</div> : null}
      <Button variant="blue" className="mt-auto" onClick={() => onOpen(event)}>
        View details
      </Button>
    </Card>
  )
}

/* Events page card: poster on top, then date, mode, title, a line. */
function EventPosterCard({ event, onOpen, className }) {
  return (
    <Card as="article" padding="frame" className={className}>
      <div className="relative h-[130px] overflow-hidden rounded-[20px]">
        {event.image ? (
          <img src={event.image} alt="" loading="lazy" className="block size-full object-cover" />
        ) : (
          <div className="glass-panel grid size-full place-items-center rounded-[20px] text-xs font-medium text-ink-4 [--panel-fill:rgba(255,255,255,.42)]">
            <span className="flex flex-col items-center gap-1.5">
              <ImageIcon aria-hidden="true" size={22} strokeWidth={1.8} />
              Event poster
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-3 pb-2.5 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-ink-2">
            {[shortDate(event.date), event.time].filter(Boolean).join(" · ")}
          </span>
          <ModeBadge event={event} />
        </div>
        <CardTitle>{event.title}</CardTitle>
        {event.description ? <CardDescription className="line-clamp-2 leading-normal">{event.description}</CardDescription> : null}
        <Button variant="blue" size="sm" className="mt-auto" onClick={() => onOpen(event)}>
          View details
        </Button>
      </div>
    </Card>
  )
}

function shareLink(event) {
  return `${window.location.origin}/events?event=${encodeURIComponent(event.id)}`
}

/* Share: the native sheet where there is one, otherwise copy the link. */
function useShare() {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return undefined
    const t = setTimeout(() => setCopied(false), 2200)
    return () => clearTimeout(t)
  }, [copied])

  const share = React.useCallback(async (event) => {
    const url = shareLink(event)
    if (navigator.share) {
      try {
        await navigator.share({ title: event.title, url })
        return
      } catch (err) {
        if (err?.name === "AbortError") return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      window.prompt("Copy this link", url)
    }
  }, [])

  return { share, copied }
}

/* Featured event (top of the Events page). */
function FeaturedEvent({ event, label = "Next up" }) {
  const { share, copied } = useShare()
  const gcal = calendarUrl(event)
  return (
    <Card as="article" variant="panel" radius="2xl" padding="none" className="flex-row flex-wrap gap-2.5 p-2.5" aria-labelledby="featured-event-title">
      <div className="relative h-[240px] min-w-0 flex-[1_1_420px] overflow-hidden rounded-[26px] sm:h-[340px]">
        <img
          src={event.image || FALLBACK_POSTER}
          alt={event.image ? `Poster for ${event.title}` : "Shola forest and grassland in mist"}
          className="block size-full object-cover"
        />
        <Badge tone="solid" size="default" className="absolute left-3 top-3 font-semibold">
          {label}
        </Badge>
      </div>
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3.5 px-4 py-4 sm:px-6 sm:py-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <DateTile date={event.date} size="lg" />
          <ModeBadge event={event} size="default" />
          {event.category ? <Badge size="default">{event.category}</Badge> : null}
        </div>
        <h2 id="featured-event-title" className="font-display text-[clamp(22px,2.4vw,28px)] font-semibold leading-[1.2] tracking-[-.02em] text-ink">
          {event.title}
        </h2>
        {event.description ? <p className="line-clamp-3 text-[15px] leading-relaxed text-ink-3">{event.description}</p> : null}
        <EventFacts event={event} />
        <div className="mt-auto flex flex-wrap gap-2.5">
          {event.registrationLink ? (
            <Button asChild variant="blue">
              <a href={event.registrationLink} target="_blank" rel="noopener noreferrer">
                Register <ExternalLink aria-hidden="true" size={14} />
              </a>
            </Button>
          ) : null}
          {gcal ? (
            <Button asChild variant={event.registrationLink ? "glass" : "blue"}>
              <a href={gcal} target="_blank" rel="noopener noreferrer">
                Add to calendar
              </a>
            </Button>
          ) : null}
          <Button variant="glass" onClick={() => share(event)} aria-live="polite">
            {copied ? "Link copied" : "Share"}
          </Button>
        </div>
      </div>
    </Card>
  )
}

/* Date / time / place rows with blue line icons. */
function EventFacts({ event }) {
  const place = event.location || (event.modeKey === "online" ? "Online — link shared on registration" : "")
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm text-ink-2">
      <li className="flex items-center gap-2">
        <CalendarDays aria-hidden="true" size={16} strokeWidth={2} className="shrink-0 text-link" />
        {longDate(event.date)}
      </li>
      {event.time ? (
        <li className="flex items-center gap-2">
          <Clock aria-hidden="true" size={16} strokeWidth={2} className="shrink-0 text-link" />
          {event.time}
        </li>
      ) : null}
      {place ? (
        <li className="flex items-center gap-2">
          <MapPin aria-hidden="true" size={16} strokeWidth={2} className="shrink-0 text-link" />
          {place}
        </li>
      ) : null}
    </ul>
  )
}

/* Event details in a glass dialog. */
function EventDialog({ event, open, onOpenChange }) {
  const { share, copied } = useShare()
  if (!event) return null
  const gcal = !event.isPast ? calendarUrl(event) : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="relative h-[180px] overflow-hidden rounded-[22px] md:h-auto md:min-h-[340px]">
            <img
              src={event.image || FALLBACK_POSTER}
              alt={event.image ? `Poster for ${event.title}` : ""}
              className="absolute inset-0 block size-full object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-3 px-3 pb-3 pt-1 md:px-4 md:py-5">
            <div className="flex flex-wrap items-center gap-2 pr-12">
              <DateTile date={event.date} />
              <ModeBadge event={event} />
              {event.category ? <Badge>{event.category}</Badge> : null}
              {event.isPast ? <Badge>Past event</Badge> : null}
            </div>
            <DialogTitle className="text-[clamp(20px,2.2vw,24px)] tracking-[-.01em]">{event.title}</DialogTitle>
            {event.description ? (
              <DialogDescription className="whitespace-pre-line text-[15px]">{event.description}</DialogDescription>
            ) : (
              <DialogDescription className="sr-only">Event details</DialogDescription>
            )}
            <EventFacts event={event} />
            <DialogFooter className="pt-2">
              {event.registrationLink && !event.isPast ? (
                <Button asChild variant="blue">
                  <a href={event.registrationLink} target="_blank" rel="noopener noreferrer">
                    Register now <ExternalLink aria-hidden="true" size={14} />
                  </a>
                </Button>
              ) : null}
              {gcal ? (
                <Button asChild variant="glass">
                  <a href={gcal} target="_blank" rel="noopener noreferrer">
                    <CalendarPlus aria-hidden="true" size={16} /> Add to calendar
                  </a>
                </Button>
              ) : null}
              <Button variant="glass" onClick={() => share(event)} aria-live="polite">
                <Share2 aria-hidden="true" size={16} /> {copied ? "Link copied" : "Share"}
              </Button>
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { EventCard, EventPosterCard, FeaturedEvent, EventDialog, EventFacts }
