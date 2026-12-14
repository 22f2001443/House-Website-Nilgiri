import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Archive } from 'lucide-react';

import { fetchEvents } from '@/api/public';
import { useAsync } from '@/hooks/use-async';
import { Button } from '@/components/ui/button';
import { SearchField } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Page, PageHeader, Section } from '@/components/site/layout';
import { CardSkeleton, EmptyState } from '@/components/site/bits';
import { EventDialog, EventPosterCard, FeaturedEvent } from '@/components/site/events';

const VIEWS = [
    { value: 'all', label: 'All' },
    { value: 'online', label: 'Online' },
    { value: 'offline', label: 'Offline' },
    { value: 'past', label: 'Past' },
];

const ALL_CATEGORIES = '__all__';
const NO_EVENTS = { upcoming: [], past: [] };

const EventsPage = () => {
    const [params, setParams] = useSearchParams();
    const { data, loading } = useAsync(fetchEvents, [], NO_EVENTS);
    const view = VIEWS.some((v) => v.value === params.get('view')) ? params.get('view') : 'all';
    const query = params.get('q') || '';
    const category = params.get('category') || ALL_CATEGORIES;

    const updateParams = (changes) => {
        const next = new URLSearchParams(params);
        Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
        setParams(next, { replace: true });
    };

    const everything = useMemo(() => [...data.upcoming, ...data.past], [data]);

    // Includes a category from the URL even before (or if no) events carry it.
    const categories = useMemo(() => {
        const found = new Set(everything.map((e) => e.category).filter(Boolean));
        if (category !== ALL_CATEGORIES) found.add(category);
        return [...found].sort((a, b) => a.localeCompare(b));
    }, [everything, category]);

    // The open event lives in the URL (?event=<id>), so shared links open it.
    const linkedId = params.get('event');
    const selected = linkedId ? everything.find((e) => String(e.id) === linkedId) || null : null;

    const listFor = (value) => {
        const source = value === 'past' ? data.past : data.upcoming;
        const q = query.trim().toLowerCase();
        return source.filter((e) => {
            if (value === 'online' || value === 'offline') {
                if (e.modeKey !== value && e.modeKey !== 'hybrid') return false;
            }
            if (category !== ALL_CATEGORIES && e.category !== category) return false;
            if (!q) return true;
            return [e.title, e.description, e.category, e.location, e.mode].join(' ').toLowerCase().includes(q);
        });
    };

    const featured = !query && category === ALL_CATEGORIES && view !== 'past' ? listFor(view)[0] : null;

    const openEvent = (event) => updateParams({ event: String(event.id) });
    const closeEvent = () => updateParams({ event: null });

    return (
        <Page>
            <Tabs value={view} onValueChange={(v) => updateParams({ view: v === 'all' ? null : v })} className="block">
                <PageHeader eyebrow="Active ops" title="Events" lead="Everything the house runs, online and in your city.">
                    <TabsList aria-label="Filter events">
                        {VIEWS.map((v) => (
                            <TabsTrigger key={v.value} value={v.value}>
                                {v.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    <Select value={category} onValueChange={(c) => updateParams({ category: c === ALL_CATEGORIES ? null : c })}>
                        <SelectTrigger aria-label="Category" className="min-w-[200px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
                            {categories.map((c) => (
                                <SelectItem key={c} value={c}>
                                    {c}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <SearchField
                        size="sm"
                        label="Search events"
                        placeholder="Search events"
                        className="min-w-0 flex-[1_1_280px]"
                        value={query}
                        onValueChange={(q) => updateParams({ q })}
                        onSubmit={(q) => updateParams({ q })}
                    />
                </PageHeader>

                {featured ? (
                    <Section className="py-4" aria-label="Next event">
                        <FeaturedEvent event={featured} />
                    </Section>
                ) : null}

                {VIEWS.map((v) => {
                    const list = listFor(v.value).filter((e) => e !== featured);
                    const heading = v.value === 'past' ? 'Past events' : featured ? 'All upcoming' : 'Upcoming events';
                    return (
                        <TabsContent key={v.value} value={v.value}>
                            <Section className="pt-8" aria-labelledby={`list-${v.value}`}>
                                <div className="flex flex-wrap items-baseline gap-3">
                                    <h2 id={`list-${v.value}`} className="font-display text-2xl font-semibold tracking-[-.02em] text-ink">
                                        {heading}
                                    </h2>
                                    {!loading ? (
                                        <span className="text-[13px] text-ink-4" aria-live="polite">
                                            {list.length + (featured ? 1 : 0)} {list.length + (featured ? 1 : 0) === 1 ? 'event' : 'events'}
                                        </span>
                                    ) : null}
                                </div>
                                {loading ? (
                                    <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4">
                                        {[0, 1, 2].map((i) => <CardSkeleton key={i} className="min-h-[300px]" />)}
                                    </div>
                                ) : list.length ? (
                                    <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4">
                                        {list.map((event) => (
                                            <EventPosterCard key={event.id} event={event} onOpen={openEvent} />
                                        ))}
                                    </div>
                                ) : featured ? (
                                    <p className="mt-3 text-[15px] text-ink-3">That's the only one on the calendar right now.</p>
                                ) : (
                                    <EmptyState
                                        className="mt-4"
                                        title={query || category !== ALL_CATEGORIES ? 'No matching events' : 'Nothing here yet'}
                                    >
                                        {query || category !== ALL_CATEGORIES
                                            ? 'Try another search or category.'
                                            : 'The forest is quiet now, come back later to check.'}
                                    </EmptyState>
                                )}
                            </Section>
                        </TabsContent>
                    );
                })}
            </Tabs>

            {view !== 'past' ? (
                <Section className="pb-8 pt-4" aria-labelledby="past-h">
                    <EmptyState
                        icon={Archive}
                        title="Past events"
                        titleId="past-h"
                        headingLevel="h2"
                        action={
                            data.past.length ? (
                                <Button
                                    variant="glass"
                                    onClick={() => {
                                        updateParams({ view: 'past' });
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                >
                                    Browse the archive
                                </Button>
                            ) : null
                        }
                    >
                        {loading
                            ? 'Looking through the archive…'
                            : data.past.length
                              ? `${data.past.length} ${data.past.length === 1 ? 'event' : 'events'} the house has already run.`
                              : 'The forest is quiet now, come back later to check.'}
                    </EmptyState>
                </Section>
            ) : null}

            <EventDialog event={selected} open={Boolean(selected)} onOpenChange={(open) => !open && closeEvent()} />
        </Page>
    );
};

export default EventsPage;
