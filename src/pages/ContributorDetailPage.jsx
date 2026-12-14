import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Code2, UserX } from 'lucide-react';

import { contributorInitials, loadContributors, tenureLabel } from '../lib/contributors';
import ContributorSocials from '../components/ContributorSocials';
import { useAsync } from '@/hooks/use-async';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Page, Section } from '@/components/site/layout';
import { CardSkeleton, EmptyState } from '@/components/site/bits';

/* /contributors/:id — one builder from public/contributors.yml. */

const BackLink = () => (
    <Button asChild variant="glass" size="sm">
        <Link to="/contributors">
            <ArrowLeft aria-hidden="true" size={15} />
            Contributors
        </Link>
    </Button>
);

const ContributorDetailPage = () => {
    const { id } = useParams();
    const { data: contributors, loading, error } = useAsync(loadContributors, [], []);
    const contributor = contributors.find((c) => c.slug === id || c.id === id);

    if (loading) {
        return (
            <Page>
                <Section className="pt-6 sm:pt-10">
                    <CardSkeleton className="min-h-[340px] rounded-[30px]" />
                </Section>
            </Page>
        );
    }

    if (error || !contributor) {
        return (
            <Page>
                <Section className="pt-6 sm:pt-10">
                    <BackLink />
                    <EmptyState
                        className="mt-5"
                        icon={error ? Code2 : UserX}
                        headingLevel="h1"
                        title={error ? "The contributors list couldn't be loaded" : 'No contributor by that name'}
                        action={error ? null : (
                            <Button asChild variant="blue" size="sm">
                                <Link to="/contributors">See all contributors</Link>
                            </Button>
                        )}
                    >
                        {error ? 'Please try again shortly.' : 'The link may be old, or the profile was renamed.'}
                    </EmptyState>
                </Section>
            </Page>
        );
    }

    const { name, tenure, role, image, bio, socials } = contributor;

    return (
        <Page>
            <Section className="pt-6 sm:pt-10">
                <BackLink />

                <Card
                    as="article"
                    radius="xl"
                    padding="frame"
                    className="mt-5 grid gap-5 md:grid-cols-[minmax(0,300px)_1fr] md:items-start"
                    aria-labelledby="contributor-name"
                >
                    <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[24px] bg-[#DCE4EE] md:aspect-[3/4]">
                        {image ? (
                            <img src={image} alt={name} className="absolute inset-0 block size-full object-cover object-top" />
                        ) : (
                            <Avatar tone="purple" size="xl" className="size-28 text-4xl">
                                <AvatarFallback>{contributorInitials(name)}</AvatarFallback>
                            </Avatar>
                        )}
                    </div>

                    <div className="flex min-w-0 flex-col px-3 pb-4 md:px-2 md:py-4 md:pr-6">
                        <div className="flex flex-wrap gap-2">
                            <Badge size="default">Contributor</Badge>
                            {tenure ? <Badge size="default">{tenureLabel(tenure)}</Badge> : null}
                        </div>
                        <h1
                            id="contributor-name"
                            className="mt-3 font-display text-[clamp(28px,3.4vw,40px)] font-bold leading-[1.08] tracking-[-.025em] text-ink"
                        >
                            {name}
                        </h1>
                        {role ? <p className="mt-1.5 text-[15px] font-medium text-ink-3">{role}</p> : null}
                        {bio ? (
                            <p className="mt-4 max-w-[600px] whitespace-pre-line text-[15px] leading-relaxed text-ink-2">{bio}</p>
                        ) : null}

                        {socials.length ? (
                            <div className="mt-6">
                                <h2 className="text-xs font-semibold uppercase tracking-[.12em] text-leaf">Connect</h2>
                                <ContributorSocials socials={socials} name={name} withLabels className="mt-2.5" />
                            </div>
                        ) : null}
                    </div>
                </Card>
            </Section>
        </Page>
    );
};

export default ContributorDetailPage;
