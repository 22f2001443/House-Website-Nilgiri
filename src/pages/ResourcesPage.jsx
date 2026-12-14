import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, ExternalLink, FolderOpen, GraduationCap, Link2, PartyPopper, PlayCircle, SearchX, Sparkles } from 'lucide-react';

import { cn } from '@/lib/utils';
import { fetchLinks } from '@/api/public';
import { useAsync } from '@/hooks/use-async';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SearchField } from '@/components/ui/input';
import { Page, PageHeader, Section } from '@/components/site/layout';
import { CardSkeleton, EmptyState } from '@/components/site/bits';

/*
 * /resources — every link admins add under Resources, grouped by section
 * ("Section > Subsection" in the category). Search lives in ?q=.
 */

/* Admin sections first, in the admin form's order; anything else after, A–Z. */
const SECTION_ORDER = ['Academics', 'Quick Links', 'Student Activity', 'Annual Fest', 'Video', 'Other'];

const SECTION_STYLE = {
    Academics: { icon: GraduationCap, tint: 'text-[#7849E4] [--glass-fill:rgba(236,228,255,.9)]' },
    'Quick Links': { icon: Link2, tint: 'text-link [--glass-fill:rgba(224,234,255,.9)]' },
    'Student Activity': { icon: Sparkles, tint: 'text-leaf [--glass-fill:rgba(214,246,229,.9)]' },
    'Annual Fest': { icon: PartyPopper, tint: 'text-[#C9381C] [--glass-fill:rgba(255,232,224,.85)]' },
    Video: { icon: PlayCircle, tint: 'text-[#C9381C] [--glass-fill:rgba(255,232,224,.85)]' },
};
const DEFAULT_STYLE = { icon: FolderOpen, tint: 'text-ink-2 [--glass-fill:rgba(255,255,255,.8)]' };

const sectionRank = (name) => {
    const i = SECTION_ORDER.indexOf(name);
    return i === -1 ? SECTION_ORDER.length - 1 : i; // unknown sections sit just before "Other"
};

const slug = (name) => `res-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

const host = (url) => {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return '';
    }
};

const isWebLink = (link) => /^https?:\/\//i.test(link.url || '');

/* Subsection-less links first, then subsections A–Z, keeping admin order within each. */
const bySubsection = (a, b) =>
    a.subsection === b.subsection ? 0 : a.subsection === '' ? -1 : b.subsection === '' ? 1 : a.subsection.localeCompare(b.subsection);

/* Group into [{ name, links }], ordered for reading. Only http(s) links are shown. */
const groupLinks = (links) => {
    const sections = new Map();
    links.filter(isWebLink).forEach((link) => {
        if (!sections.has(link.section)) sections.set(link.section, []);
        sections.get(link.section).push(link);
    });
    return [...sections.entries()]
        .sort(([a], [b]) => sectionRank(a) - sectionRank(b) || a.localeCompare(b))
        .map(([name, items]) => ({ name, links: [...items].sort(bySubsection) }));
};

const LinkCard = ({ link }) => (
    <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="glass-panel group flex min-w-0 flex-col gap-1.5 rounded-[20px] px-4 py-3.5 text-ink no-underline transition-transform [--panel-fill:rgba(255,255,255,.66)] hover:-translate-y-px hover:text-ink"
    >
        {link.subsection ? (
            <Badge size="sm" className="mb-0.5 text-ink-3">
                {link.subsection}
            </Badge>
        ) : null}
        <span className="flex items-start justify-between gap-3">
            <span className="text-[15px] font-semibold leading-snug">{link.title}</span>
            <ExternalLink aria-hidden="true" size={14} className="mt-1 shrink-0 text-ink-4 transition-colors group-hover:text-link" />
        </span>
        {link.description ? <span className="line-clamp-2 text-[13px] leading-normal text-ink-3">{link.description}</span> : null}
        {host(link.url) ? <span className="mt-auto pt-1 text-xs text-ink-4">{host(link.url)}</span> : null}
    </a>
);

const ResourcesPage = () => {
    const [params, setParams] = useSearchParams();
    const { data: links, loading, error } = useAsync(fetchLinks, [], []);
    const query = params.get('q') || '';

    const setQuery = (q) => {
        const next = new URLSearchParams(params);
        if (q) next.set('q', q);
        else next.delete('q');
        setParams(next, { replace: true });
    };

    const sections = useMemo(() => {
        const q = query.trim().toLowerCase();
        const shown = q
            ? links.filter((l) => [l.title, l.description, l.section, l.subsection, l.url].join(' ').toLowerCase().includes(q))
            : links;
        return groupLinks(shown);
    }, [links, query]);

    return (
        <Page>
            <PageHeader
                eyebrow="Knowledge base"
                title="Resources"
                lead="Official IITM links, course-wise question papers and student-made notes, collected by the house in one place."
            >
                <SearchField
                    size="sm"
                    label="Search resources"
                    placeholder="Search resources"
                    className="min-w-0 flex-[1_1_320px]"
                    value={query}
                    onValueChange={setQuery}
                    onSubmit={setQuery}
                />
            </PageHeader>

            <Section className="py-2">
                <Card radius="md" padding="sm" className="max-w-[860px] gap-2 text-sm leading-relaxed text-ink-3 [--panel-fill:rgba(255,255,255,.55)]">
                    <p>
                        The official links come straight from IITM, so they stay relevant and authentic. The course-wise
                        question paper collection lets you find the papers for your course without scrolling through
                        everything, and the student-made notes and other unofficial resources have proven valuable
                        supplements along the way.
                    </p>
                </Card>
                {sections.length > 1 ? (
                    <nav aria-label="Resource sections" className="mt-4 flex flex-wrap gap-1.5">
                        {sections.map((s) => (
                            <Badge key={s.name} asChild size="default" className="no-underline transition-transform hover:-translate-y-px">
                                <a href={`#${slug(s.name)}`}>{s.name}</a>
                            </Badge>
                        ))}
                    </nav>
                ) : null}
            </Section>

            <div aria-live="polite" aria-busy={loading}>
                {loading ? (
                    <Section className="pt-4">
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-3">
                            {[0, 1, 2, 3, 4, 5].map((i) => <CardSkeleton key={i} className="min-h-[96px] rounded-[20px]" />)}
                        </div>
                    </Section>
                ) : error ? (
                    <Section className="pt-4">
                        <EmptyState icon={BookOpen} title="Resources couldn't be loaded">
                            Please try again in a little while.
                        </EmptyState>
                    </Section>
                ) : !sections.length ? (
                    <Section className="pt-4">
                        {query ? (
                            <EmptyState
                                icon={SearchX}
                                title="No resources match"
                                action={
                                    <Button variant="glass" onClick={() => setQuery('')}>
                                        Clear search
                                    </Button>
                                }
                            >
                                Try a course name, a section or part of a link.
                            </EmptyState>
                        ) : (
                            <EmptyState icon={BookOpen} title="No resources yet">
                                The archives are empty for now. Check back soon.
                            </EmptyState>
                        )}
                    </Section>
                ) : (
                    sections.map((section) => {
                        const { icon: Icon, tint } = SECTION_STYLE[section.name] || DEFAULT_STYLE;
                        return (
                            <Section key={section.name} id={slug(section.name)} className="pb-2 pt-6" aria-labelledby={`${slug(section.name)}-h`}>
                                <div className="flex items-center gap-3">
                                    <span className={cn('glass rim-thin relative grid size-9 place-items-center rounded-xl', tint)}>
                                        <Icon aria-hidden="true" size={18} />
                                    </span>
                                    <h2 id={`${slug(section.name)}-h`} className="font-display text-2xl font-semibold text-ink">
                                        {section.name}
                                    </h2>
                                    <span className="text-[13px] text-ink-4">
                                        {section.links.length} {section.links.length === 1 ? 'link' : 'links'}
                                    </span>
                                </div>
                                <div className="mt-3.5 grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-3">
                                    {section.links.map((link) => (
                                        <LinkCard key={link.id} link={link} />
                                    ))}
                                </div>
                            </Section>
                        );
                    })
                )}
            </div>
        </Page>
    );
};

export default ResourcesPage;
