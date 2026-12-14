import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { shortDate } from '@/api/public';
import { MEETUP_REGIONS } from '@/lib/site-links';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eyebrow, Section, SectionHeading } from '@/components/site/layout';
import { CardSkeleton, EmptyState } from '@/components/site/bits';
import { EventCard, EventDialog } from '@/components/site/events';

const FILTERS = [
    { value: 'all', label: 'All' },
    { value: 'online', label: 'Online' },
    { value: 'offline', label: 'Offline' },
];

/* Hybrid events count as both online and offline. */
const matches = (event, filter) => filter === 'all' || event.modeKey === filter || event.modeKey === 'hybrid';

const MeetupsAside = ({ meetups, loading }) => {
    const shown = useMemo(() => {
        const upcoming = meetups.filter((m) => !m.isPast);
        return (upcoming.length ? upcoming : meetups).slice(0, 3);
    }, [meetups]);

    return (
        <Card
            as="aside"
            radius="xl"
            padding="default"
            aria-labelledby="meetups-h"
            className="min-w-0 flex-[1_1_280px] gap-3.5 self-stretch [--panel-fill:rgba(255,255,255,.62)]"
        >
            <div>
                <Eyebrow>Pulse gatherings</Eyebrow>
                <h2 id="meetups-h" className="mt-1 font-display text-2xl font-semibold text-ink">Meetups</h2>
            </div>

            {loading ? (
                <div aria-hidden="true" className="flex flex-col gap-2">
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="glass-panel h-[58px] animate-pulse rounded-2xl" />
                    ))}
                </div>
            ) : shown.length ? (
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    {shown.map((m) => (
                        <li key={m.id}>
                            <Link
                                to={`/meetups?meetup=${encodeURIComponent(m.id)}`}
                                className="glass-panel flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-ink no-underline transition-transform hover:-translate-y-px hover:text-ink"
                            >
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold">{m.title}</span>
                                    <span className="mt-0.5 block text-xs text-ink-3">
                                        {[m.location || m.organiser, m.isPast ? `Held ${shortDate(m.date)}` : shortDate(m.date)]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </span>
                                </span>
                                {!m.isPast ? (
                                    <span className="gloss-on size-2.5 shrink-0 rounded-full" aria-label="Upcoming" role="img" />
                                ) : null}
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-ink-3">No meetups on the calendar yet.</p>
            )}

            <div>
                <h3 className="text-[13px] font-semibold text-ink-2">Find your region</h3>
                <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
                    {MEETUP_REGIONS.map((region) => (
                        <li key={region}>
                            <Badge asChild size="sm" className="no-underline transition-transform hover:-translate-y-px">
                                <Link to={`/meetups?region=${encodeURIComponent(region)}`}>{region}</Link>
                            </Badge>
                        </li>
                    ))}
                </ul>
            </div>

            <Button asChild variant="glass" size="sm" className="mt-auto w-full">
                <Link to="/meetups">All meetups</Link>
            </Button>
        </Card>
    );
};

const UpcomingEvents = ({ events, eventsLoading, meetups, meetupsLoading }) => {
    const [filter, setFilter] = useState('all');
    const [selected, setSelected] = useState(null);

    return (
        <Section id="events" aria-labelledby="events-h" className="flex flex-wrap gap-5">
            <Tabs value={filter} onValueChange={setFilter} className="min-w-0 flex-[999_1_600px] gap-5">
                <SectionHeading
                    eyebrow="Active ops"
                    title="Upcoming events"
                    id="events-h"
                    action={
                        <TabsList aria-label="Filter events">
                            {FILTERS.map((f) => (
                                <TabsTrigger key={f.value} value={f.value}>
                                    {f.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    }
                />
                {FILTERS.map((f) => {
                    const list = events.filter((e) => matches(e, f.value)).slice(0, 3);
                    return (
                        <TabsContent key={f.value} value={f.value}>
                            {eventsLoading ? (
                                <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4">
                                    {[0, 1, 2].map((i) => <CardSkeleton key={i} />)}
                                </div>
                            ) : list.length ? (
                                <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4">
                                    {list.map((event) => (
                                        <EventCard key={event.id} event={event} onOpen={setSelected} />
                                    ))}
                                </div>
                            ) : (
                                <EmptyState
                                    title={f.value === 'all' ? 'No upcoming events' : `No ${f.label.toLowerCase()} events coming up`}
                                    action={
                                        <Button asChild variant="glass">
                                            <Link to="/events?view=past">Browse past events</Link>
                                        </Button>
                                    }
                                >
                                    The forest is quiet now, come back later to check.
                                </EmptyState>
                            )}
                        </TabsContent>
                    );
                })}
            </Tabs>

            <MeetupsAside meetups={meetups} loading={meetupsLoading} />

            <EventDialog event={selected} open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)} />
        </Section>
    );
};

export default UpcomingEvents;
