import * as React from "react"
import { Link } from "react-router-dom"
import { Activity, ArrowRight, Brain, Code, Instagram, Music, Plus, Trophy, User, Users, Zap } from "lucide-react"

import { cn } from "@/lib/utils"
import { shortDate } from "@/api/public"
import { getCommunityFormUrl } from "@/data/communityForms"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"

const ICONS = {
  technical: Code,
  coding: Code,
  sports: Trophy,
  cultural: Music,
  social: Users,
  esports: Zap,
  chess: Brain,
  statistic: Activity,
  quiz: Plus,
}

/* Tints cycle like the design: coral, sky, lavender. */
const TINTS = [
  "text-[#C9381C] [--glass-fill:rgba(255,232,224,.85)]",
  "text-link [--glass-fill:rgba(224,234,255,.9)]",
  "text-[#7849E4] [--glass-fill:rgba(236,228,255,.9)]",
]

const iconFor = (community) => {
  const name = `${community.category} ${community.name}`.toLowerCase()
  const key = Object.keys(ICONS).find((k) => name.includes(k))
  return ICONS[key] || Users
}

/* The join form: the admin's joining_form, else the known form for that name. */
const joinFormFor = (community) => community.joiningForm || getCommunityFormUrl(community.name) || ""

/* The logo admins upload for the community, else an icon picked from its name. */
function CommunityMark({ community, index = 0, size = "default", className }) {
  const box = size === "lg" ? "size-14 rounded-[18px]" : "size-10 rounded-[14px]"
  if (community.image) {
    return (
      <img
        src={community.image}
        alt=""
        loading="lazy"
        className={cn(box, "shrink-0 object-cover shadow-[0_0_0_2px_#fff,0_6px_12px_-6px_rgba(45,55,95,.4)]", className)}
      />
    )
  }
  return (
    <div className={cn("glass rim-thin relative grid shrink-0 place-items-center", box, TINTS[index % TINTS.length], className)}>
      {React.createElement(iconFor(community), { "aria-hidden": true, size: size === "lg" ? 24 : 18, strokeWidth: 2 })}
    </div>
  )
}

/* Card for the communities page: mark, name, a line, and "Explore". */
function CommunityCard({ community, index, onOpen }) {
  return (
    <Card as="article" radius="md" padding="sm" className="min-w-0 gap-3">
      <div className="flex items-start justify-between gap-3">
        <CommunityMark community={community} index={index} size="lg" />
        {community.category ? <Badge className="capitalize">{community.category}</Badge> : null}
      </div>
      <div className="min-w-0">
        <CardTitle>{community.name}</CardTitle>
        {community.description ? (
          <CardDescription className="mt-1 line-clamp-3 text-[13px] leading-normal">{community.description}</CardDescription>
        ) : null}
      </div>
      <Button variant="glass" size="sm" className="mt-auto self-start" onClick={() => onOpen(community)}>
        Explore <ArrowRight aria-hidden="true" size={14} />
      </Button>
    </Card>
  )
}

/* Details: description, lead, events hosted, then Join and Instagram. */
function CommunityDialog({ community, open, onOpenChange }) {
  if (!community) return null
  const formUrl = joinFormFor(community)
  const instagram = /^https?:\/\//i.test(community.instagram) ? community.instagram : ""

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="flex items-center gap-3.5 pr-12">
          <CommunityMark community={community} size="lg" />
          <div className="min-w-0">
            <div className="flex flex-wrap gap-1.5">
              <Badge>Community</Badge>
              {community.category ? <Badge className="capitalize">{community.category}</Badge> : null}
            </div>
            <DialogTitle className="mt-1.5">{community.name}</DialogTitle>
          </div>
        </div>

        {community.description ? (
          <DialogDescription className="mt-4 whitespace-pre-line">{community.description}</DialogDescription>
        ) : (
          <DialogDescription className="sr-only">About {community.name}</DialogDescription>
        )}

        {community.lead ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-ink-2">
            <User aria-hidden="true" size={16} className="text-link" /> Lead: {community.lead}
          </p>
        ) : null}

        {community.events.length ? (
          <section aria-labelledby="community-events-h" className="mt-5">
            <h3 id="community-events-h" className="text-[13px] font-semibold uppercase tracking-[.1em] text-ink-4">
              Events hosted
            </h3>
            <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0">
              {community.events.map((event) => (
                <li key={event.id} className="glass-panel flex items-center gap-3 rounded-2xl px-3 py-2.5">
                  {event.image ? <img src={event.image} alt="" className="size-10 shrink-0 rounded-xl object-cover" /> : null}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink">{event.title}</span>
                    <span className="block text-xs text-ink-3">
                      {[event.date ? shortDate(event.date) : "", event.location].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {formUrl || instagram ? (
          <DialogFooter>
            {formUrl ? (
              <Button asChild variant="blue">
                <Link
                  to={`/join?community=${encodeURIComponent(community.id)}`}
                  state={{ fromJoinButton: true, community: { ...community, joining_form: formUrl } }}
                >
                  Join community <ArrowRight aria-hidden="true" size={14} />
                </Link>
              </Button>
            ) : null}
            {instagram ? (
              <Button asChild variant="glass">
                <a href={instagram} target="_blank" rel="noopener noreferrer">
                  <Instagram aria-hidden="true" size={16} /> Instagram
                </a>
              </Button>
            ) : null}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

export { CommunityMark, CommunityCard, CommunityDialog }
