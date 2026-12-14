import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarPlus } from 'lucide-react';

import { calendarUrl, shortDate } from '@/api/public';
import { PULSE_FORM_URL } from '@/lib/site-links';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SearchField } from '@/components/ui/input';
import { Section } from '@/components/site/layout';

/* The floating "Next up" card over the hero photo. */
const NextUp = ({ event, loading }) => {
    const gcal = event ? calendarUrl(event) : null;
    return (
        <div className="glass-panel absolute left-3 top-10 z-[2] w-[230px] rounded-[22px] p-4 [--panel-fill:rgba(255,255,255,.78)] min-[900px]:-left-10">
            <h2 className="font-display text-[15px] font-semibold text-ink">Next up</h2>
            <p className="mt-1 text-[13px] leading-snug text-ink-3">
                {loading
                    ? 'Checking the calendar…'
                    : event
                      ? `${event.title} · ${shortDate(event.date)}`
                      : 'Nothing scheduled yet. Check back soon.'}
            </p>
            {gcal ? (
                <div className="glass rim-thin relative mt-3 flex items-center justify-between gap-2 rounded-full py-1 pl-3.5 pr-1">
                    <span className="text-[13px] font-medium">Add to calendar</span>
                    <Button asChild variant="blue" size="icon-sm" className="size-8" aria-label={`Add ${event.title} to Google Calendar`}>
                        <a href={gcal} target="_blank" rel="noopener noreferrer">
                            <CalendarPlus aria-hidden="true" size={16} />
                        </a>
                    </Button>
                </div>
            ) : !loading ? (
                <Button asChild variant="glass" size="sm" className="mt-3 w-full">
                    <Link to="/events">See past events</Link>
                </Button>
            ) : null}
        </div>
    );
};

const HomeHero = ({ nextEvent, loading }) => {
    const navigate = useNavigate();

    return (
        <Section className="flex flex-wrap items-center gap-10 pb-8 pt-6 sm:pt-10">
            <div className="min-w-0 flex-[1_1_520px]">
                <Badge size="lg" dot="live">The Blue Mountains · IIT Madras BS</Badge>
                <h1 className="mt-4 font-display text-[clamp(36px,4.6vw,56px)] font-bold leading-[1.04] tracking-[-.03em] text-ink">
                    Welcome to
                    <br />
                    Nilgiri House
                </h1>
                <p className="mt-4 max-w-[480px] text-base leading-relaxed text-ink-3">
                    Events, meetups, communities and the people who run them. Everything happening in the house, in one place.
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                    <Button asChild variant="red" size="lg">
                        <a href={PULSE_FORM_URL} target="_blank" rel="noreferrer">Join the WhatsApp Pulse</a>
                    </Button>
                    <Button asChild variant="blue" size="lg">
                        <Link to="/events">See upcoming events</Link>
                    </Button>
                    <Button asChild variant="glass" size="lg">
                        <Link to="/council">Meet the council</Link>
                    </Button>
                </div>
                <SearchField
                    className="mt-6 max-w-[500px]"
                    label="Search events"
                    placeholder="Search events"
                    onSubmit={(q) => navigate(q.trim() ? `/events?q=${encodeURIComponent(q.trim())}` : '/events')}
                />
            </div>

            <div className="relative ml-auto min-w-0 max-w-[440px] flex-[1_1_360px]">
                <Card padding="none" className="rounded-[32px] p-2.5">
                    <figure className="relative m-0 h-[340px] overflow-hidden rounded-[24px] sm:h-[420px]">
                        <img
                            src="/glass/marlimund-mist.jpg"
                            alt="Tea terraces under mist at Marlimund, above Ooty Lake"
                            className="block size-full object-cover"
                        />
                        <figcaption className="glass-panel absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-[18px] px-4 py-3 [--panel-fill:rgba(255,255,255,.74)]">
                            <span>
                                <span className="block font-display text-[15px] font-semibold text-ink">Mist over Marlimund</span>
                                <span className="mt-0.5 block text-xs text-ink-3">Hazy Valley · above Ooty Lake</span>
                            </span>
                            <span className="text-[11px] font-semibold tracking-[.08em] text-ink-2">PLATE II</span>
                        </figcaption>
                    </figure>
                </Card>
                <NextUp event={nextEvent} loading={loading} />
            </div>
        </Section>
    );
};

export default HomeHero;
