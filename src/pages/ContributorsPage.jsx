import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Code2 } from 'lucide-react';

import { compareTenures, contributorInitials, loadContributors, tenureLabel } from '../lib/contributors';
import ContributorSocials from '../components/ContributorSocials';
import { useAsync } from '@/hooks/use-async';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Page, PageHeader, Section } from '@/components/site/layout';
import { CardSkeleton, EmptyState } from '@/components/site/bits';

/* /contributors — the people in public/contributors.yml, newest tenure first. */

const TONES = ['purple', 'blue', 'red'];

const ContributorCard = ({ contributor, tone }) => (
    <Card as="article" radius="md" padding="frame" className="gap-0">
        <Link to={`/contributors/${contributor.slug}`} className="group block text-ink no-underline hover:text-ink">
            <div className="relative grid h-[190px] place-items-center overflow-hidden rounded-2xl bg-[#DCE4EE]">
                {contributor.image ? (
                    <img
                        src={contributor.image}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 block size-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                ) : (
                    <Avatar tone={tone} size="xl">
                        <AvatarFallback>{contributorInitials(contributor.name)}</AvatarFallback>
                    </Avatar>
                )}
            </div>
            <div className="px-2 pb-1 pt-3">
                <h3 className="text-[15px] font-semibold leading-snug group-hover:text-link">{contributor.name}</h3>
                {contributor.role ? <p className="mt-0.5 text-[13px] text-ink-3">{contributor.role}</p> : null}
            </div>
        </Link>
        <ContributorSocials socials={contributor.socials} name={contributor.name} className="px-2 pb-1.5 pt-2" />
    </Card>
);

const ContributorsPage = () => {
    const { data: contributors, loading, error } = useAsync(loadContributors, [], []);

    const groups = useMemo(() => {
        const byTenure = contributors.reduce((acc, c) => {
            (acc[c.tenure] ||= []).push(c);
            return acc;
        }, {});
        return Object.keys(byTenure)
            .sort(compareTenures)
            .map((tenure) => ({ tenure, people: byTenure[tenure] }));
    }, [contributors]);

    return (
        <Page>
            <PageHeader
                eyebrow="Credit where it's due"
                title="Contributors"
                lead="The people who built the Nilgiri House website, from the first line of code to the last pixel. Pick one to meet them."
            />

            <div aria-live="polite" aria-busy={loading}>
                {loading ? (
                    <Section className="pt-4">
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))] gap-4">
                            {[0, 1, 2, 3].map((i) => <CardSkeleton key={i} className="min-h-[270px] rounded-[22px]" />)}
                        </div>
                    </Section>
                ) : error || !groups.length ? (
                    <Section className="pt-4">
                        <EmptyState icon={Code2} title={error ? "The contributors list couldn't be loaded" : 'No contributors listed yet'}>
                            {error ? 'Please try again shortly.' : 'Come back soon to meet the builders.'}
                        </EmptyState>
                    </Section>
                ) : (
                    groups.map(({ tenure, people }, gi) => (
                        <Section key={tenure} className="pb-2 pt-6" aria-labelledby={`tenure-${gi}`}>
                            <div className="flex items-baseline gap-3">
                                <h2 id={`tenure-${gi}`} className="font-display text-2xl font-semibold text-ink">
                                    {tenureLabel(tenure)}
                                </h2>
                                <span className="text-[13px] text-ink-4">
                                    {people.length} {people.length === 1 ? 'builder' : 'builders'}
                                </span>
                            </div>
                            <div className="mt-3.5 grid grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))] gap-4">
                                {people.map((c, i) => (
                                    <ContributorCard key={c.slug || c.id} contributor={c} tone={TONES[i % TONES.length]} />
                                ))}
                            </div>
                        </Section>
                    ))
                )}
            </div>
        </Page>
    );
};

export default ContributorsPage;
