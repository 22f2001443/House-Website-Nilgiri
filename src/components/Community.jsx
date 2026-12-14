import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchX, Users } from 'lucide-react';

import { fetchCommunities, fetchCommunity } from '@/api/public';
import { useAsync } from '@/hooks/use-async';
import { Button } from '@/components/ui/button';
import { SearchField } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Page, PageHeader, Section } from '@/components/site/layout';
import { CardSkeleton, EmptyState } from '@/components/site/bits';
import { CommunityCard, CommunityDialog } from '@/components/site/community';

const ALL = 'all';

/*
 * /community — every community the admins have added. Search, category and
 * the open community live in the URL (?q=, ?category=, ?community=<id>), so
 * the home page can link straight to one.
 */
const Community = () => {
    const [params, setParams] = useSearchParams();
    const { data: communities, loading, error } = useAsync(fetchCommunities, [], []);

    const query = params.get('q') || '';
    const category = params.get('category') || ALL;

    const updateParams = (changes) => {
        const next = new URLSearchParams(params);
        Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
        setParams(next, { replace: true });
    };

    // Only categories that communities actually have; no tabs if there's one or none.
    const categories = useMemo(
        () => [...new Set(communities.map((c) => c.category).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
        [communities]
    );

    const shown = useMemo(() => {
        const q = query.trim().toLowerCase();
        return communities.filter((c) => {
            if (category !== ALL && c.category !== category) return false;
            if (!q) return true;
            return [c.name, c.description, c.lead, c.category].join(' ').toLowerCase().includes(q);
        });
    }, [communities, category, query]);

    // The list has no events; the open community's details add them.
    const openId = params.get('community');
    const detail = useAsync(() => (openId ? fetchCommunity(openId) : Promise.resolve(null)), [openId], null);
    const listed = openId ? communities.find((c) => String(c.id) === openId) || null : null;
    const selected = detail.data && String(detail.data.id) === openId ? detail.data : listed;

    return (
        <Page>
            <PageHeader eyebrow="Communities" title="Join the tribe" lead="Find your frequency and grow with the pack.">
                {categories.length > 1 ? (
                    <Tabs value={category} onValueChange={(v) => updateParams({ category: v === ALL ? null : v })} className="block">
                        <TabsList aria-label="Filter by category">
                            <TabsTrigger value={ALL}>All</TabsTrigger>
                            {categories.map((c) => (
                                <TabsTrigger key={c} value={c} className="capitalize">
                                    {c}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                ) : null}
                <SearchField
                    size="sm"
                    label="Search communities"
                    placeholder="Search communities"
                    className="min-w-0 flex-[1_1_280px]"
                    value={query}
                    onValueChange={(q) => updateParams({ q })}
                    onSubmit={(q) => updateParams({ q })}
                />
            </PageHeader>

            <Section className="pt-4" aria-live="polite" aria-busy={loading}>
                {loading ? (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4">
                        {[0, 1, 2, 3].map((i) => <CardSkeleton key={i} className="min-h-[220px] rounded-[22px]" />)}
                    </div>
                ) : error ? (
                    <EmptyState icon={Users} title="Communities couldn't be loaded">
                        Please try again in a little while.
                    </EmptyState>
                ) : shown.length ? (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4">
                        {shown.map((community, i) => (
                            <CommunityCard
                                key={community.id}
                                community={community}
                                index={i}
                                onOpen={(c) => updateParams({ community: String(c.id) })}
                            />
                        ))}
                    </div>
                ) : communities.length ? (
                    <EmptyState
                        icon={SearchX}
                        title="No communities match"
                        action={
                            <Button variant="glass" onClick={() => updateParams({ q: null, category: null })}>
                                Clear filters
                            </Button>
                        }
                    >
                        Try another name or category.
                    </EmptyState>
                ) : (
                    <EmptyState icon={Users} title="No communities yet">
                        The forest is quiet now, come back later to check.
                    </EmptyState>
                )}
            </Section>

            <CommunityDialog
                community={selected}
                open={Boolean(selected)}
                onOpenChange={(open) => !open && updateParams({ community: null })}
            />
        </Page>
    );
};

export default Community;
