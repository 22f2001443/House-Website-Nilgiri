import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarDays, Clock, ExternalLink, ImageIcon, Instagram, MapPin, User } from 'lucide-react';

import { fetchMeetups, longDate, shortDate } from '@/api/public';
import { MEETUP_REGIONS } from '@/lib/site-links';
import { useAsync } from '@/hooks/use-async';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { SearchField } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Page, PageHeader, Section } from '@/components/site/layout';
import { CardSkeleton, DateTile, EmptyState } from '@/components/site/bits';

const BATCH = 12;
const ALL_REGIONS = '__all__';

const inRegion = (meetup, region) => {
    if (region === ALL_REGIONS) return true;
    const haystack = [meetup.title, meetup.location, meetup.organiser].join(' ');
    return region
        .split(/[-\s]+/)
        .filter((token) => token.length >= 2)
        .some((token) => new RegExp(`\\b${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(haystack));
};

const StatusBadge = ({ meetup }) => (
    <Badge dot={meetup.isPast ? undefined : 'live'}>{meetup.isPast ? 'Archived' : 'Upcoming'}</Badge>
);

const MeetupCard = ({ meetup, onOpen }) => (
    <Card as="article" padding="frame">
        <div className="relative h-[150px] overflow-hidden rounded-[20px]">
            {meetup.image ? (
                <img src={meetup.image} alt="" loading="lazy" className="block size-full object-cover" />
            ) : (
                <div className="glass-panel grid size-full place-items-center rounded-[20px] text-xs font-medium text-ink-4 [--panel-fill:rgba(255,255,255,.42)]">
                    <span className="flex flex-col items-center gap-1.5">
                        <ImageIcon aria-hidden="true" size={22} strokeWidth={1.8} />
                        Meetup photo
                    </span>
                </div>
            )}
        </div>
        <div className="flex flex-1 flex-col gap-2 px-3 pb-2.5 pt-3">
            <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-ink-2">{shortDate(meetup.date)}</span>
                <StatusBadge meetup={meetup} />
            </div>
            <CardTitle>{meetup.title}</CardTitle>
            {meetup.location || meetup.organiser ? (
                <CardDescription className="flex items-center gap-1.5">
                    <MapPin aria-hidden="true" size={14} className="shrink-0 text-link" />
                    {meetup.location || meetup.organiser}
                </CardDescription>
            ) : null}
            <Button variant="blue" size="sm" className="mt-auto" onClick={() => onOpen(meetup)}>
                View details
            </Button>
        </div>
    </Card>
);

const MeetupDialog = ({ meetup, open, onOpenChange }) => {
    if (!meetup) return null;
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent size="lg">
                <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
                    <div className="relative h-[180px] overflow-hidden rounded-[22px] md:h-auto md:min-h-[340px]">
                        <img
                            src={meetup.image || '/glass/blue-hills.jpg'}
                            alt={meetup.image ? `Photo from ${meetup.title}` : ''}
                            className="absolute inset-0 block size-full object-cover"
                        />
                    </div>
                    <div className="flex min-w-0 flex-col gap-3 px-3 pb-3 pt-1 md:px-4 md:py-5">
                        <div className="flex flex-wrap items-center gap-2 pr-12">
                            <DateTile date={meetup.date} />
                            <StatusBadge meetup={meetup} />
                            {meetup.number ? <Badge>Meetup #{meetup.number}</Badge> : null}
                        </div>
                        <DialogTitle className="text-[clamp(20px,2.2vw,24px)]">{meetup.title}</DialogTitle>
                        {meetup.description ? (
                            <DialogDescription className="whitespace-pre-line text-[15px]">{meetup.description}</DialogDescription>
                        ) : (
                            <DialogDescription className="sr-only">Meetup details</DialogDescription>
                        )}
                        <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm text-ink-2">
                            <li className="flex items-center gap-2">
                                <CalendarDays aria-hidden="true" size={16} className="shrink-0 text-link" />
                                {longDate(meetup.date)}
                            </li>
                            {meetup.time ? (
                                <li className="flex items-center gap-2">
                                    <Clock aria-hidden="true" size={16} className="shrink-0 text-link" />
                                    {meetup.time}
                                </li>
                            ) : null}
                            {meetup.location ? (
                                <li className="flex items-center gap-2">
                                    <MapPin aria-hidden="true" size={16} className="shrink-0 text-link" />
                                    {meetup.location}
                                </li>
                            ) : null}
                            {meetup.organiser ? (
                                <li className="flex items-center gap-2">
                                    <User aria-hidden="true" size={16} className="shrink-0 text-link" />
                                    {meetup.organiser}
                                </li>
                            ) : null}
                        </ul>
                        {(meetup.registerLink && !meetup.isPast) || meetup.instaLink ? (
                            <DialogFooter className="pt-2">
                                {meetup.registerLink && !meetup.isPast ? (
                                    <Button asChild variant="blue">
                                        <a href={meetup.registerLink} target="_blank" rel="noopener noreferrer">
                                            Register now <ExternalLink aria-hidden="true" size={14} />
                                        </a>
                                    </Button>
                                ) : null}
                                {meetup.instaLink ? (
                                    <Button asChild variant="glass">
                                        <a href={meetup.instaLink} target="_blank" rel="noopener noreferrer">
                                            <Instagram aria-hidden="true" size={16} /> View on Instagram
                                        </a>
                                    </Button>
                                ) : null}
                            </DialogFooter>
                        ) : null}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

const Meetups = () => {
    const [params, setParams] = useSearchParams();
    const { data: meetups, loading } = useAsync(fetchMeetups, [], []);
    const [shown, setShown] = useState(BATCH);

    const view = params.get('view') === 'past' ? 'past' : 'upcoming';
    const regionParam = params.get('region');
    const region = MEETUP_REGIONS.includes(regionParam) ? regionParam : ALL_REGIONS;
    const query = params.get('q') || '';

    const updateParams = (changes) => {
        const next = new URLSearchParams(params);
        Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
        setParams(next, { replace: true });
        // A new filter starts from the first page; opening a meetup doesn't.
        if (Object.keys(changes).some((key) => key !== 'meetup')) setShown(BATCH);
    };

    const listFor = (value) => {
        const q = query.trim().toLowerCase();
        return meetups
            .filter((m) => (value === 'past' ? m.isPast : !m.isPast))
            .filter((m) => inRegion(m, region))
            .filter((m) => !q || [m.title, m.description, m.location, m.organiser].join(' ').toLowerCase().includes(q))
            .sort((a, b) =>
                value === 'past'
                    ? (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0)
                    : (a.date?.getTime() ?? Infinity) - (b.date?.getTime() ?? Infinity)
            );
    };

    // The open meetup lives in the URL (?meetup=<id>), so the home page can link to it.
    const linkedId = params.get('meetup');
    const selected = linkedId ? meetups.find((m) => String(m.id) === linkedId) || null : null;

    const counts = useMemo(
        () => ({ upcoming: meetups.filter((m) => !m.isPast).length, past: meetups.filter((m) => m.isPast).length }),
        [meetups]
    );

    return (
        <Page>
            <Tabs value={view} onValueChange={(v) => updateParams({ view: v === 'upcoming' ? null : v })} className="block">
                <PageHeader eyebrow="Pulse gatherings" title="Meetups" lead="House members meeting up in person, city by city.">
                    <TabsList aria-label="Meetup timeline">
                        <TabsTrigger value="upcoming">Upcoming{!loading ? ` (${counts.upcoming})` : ''}</TabsTrigger>
                        <TabsTrigger value="past">Past{!loading ? ` (${counts.past})` : ''}</TabsTrigger>
                    </TabsList>
                    <Select value={region} onValueChange={(v) => updateParams({ region: v === ALL_REGIONS ? null : v })}>
                        <SelectTrigger aria-label="Region" className="min-w-[190px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL_REGIONS}>All regions</SelectItem>
                            {MEETUP_REGIONS.map((r) => (
                                <SelectItem key={r} value={r}>
                                    {r}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <SearchField
                        size="sm"
                        label="Search meetups"
                        placeholder="Search meetups"
                        className="min-w-0 flex-[1_1_280px]"
                        value={query}
                        onValueChange={(q) => updateParams({ q })}
                        onSubmit={(q) => updateParams({ q })}
                    />
                </PageHeader>

                {['upcoming', 'past'].map((value) => {
                    const list = listFor(value);
                    return (
                        <TabsContent key={value} value={value}>
                            <Section className="pt-4">
                                {loading ? (
                                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4">
                                        {[0, 1, 2].map((i) => <CardSkeleton key={i} className="min-h-[300px]" />)}
                                    </div>
                                ) : list.length ? (
                                    <>
                                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4">
                                            {list.slice(0, shown).map((m) => (
                                                <MeetupCard
                                                    key={m.id}
                                                    meetup={m}
                                                    onOpen={(meetup) => updateParams({ meetup: String(meetup.id) })}
                                                />
                                            ))}
                                        </div>
                                        {shown < list.length ? (
                                            <div className="mt-6 flex justify-center">
                                                <Button variant="glass" onClick={() => setShown((n) => n + BATCH)}>
                                                    Load more ({list.length - shown} remaining)
                                                </Button>
                                            </div>
                                        ) : null}
                                    </>
                                ) : (
                                    <EmptyState title={region !== ALL_REGIONS || query ? 'No matching meetups' : 'Nothing here yet'}>
                                        {region !== ALL_REGIONS || query
                                            ? 'Try another region or search.'
                                            : 'The forest is quiet now, come back later to check.'}
                                    </EmptyState>
                                )}
                            </Section>
                        </TabsContent>
                    );
                })}
            </Tabs>

            <MeetupDialog
                meetup={selected}
                open={Boolean(selected)}
                onOpenChange={(open) => !open && updateParams({ meetup: null })}
            />
        </Page>
    );
};

export default Meetups;
