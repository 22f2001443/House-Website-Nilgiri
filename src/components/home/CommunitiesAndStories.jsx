import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Brain, Code, Music, Play, Plus, Trophy, Users, Zap } from 'lucide-react';

import { cn } from '@/lib/utils';
import { SOCIAL_LINKS } from '@/lib/site-links';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Eyebrow, Section } from '@/components/site/layout';
import { CardSkeleton } from '@/components/site/bits';

const ICONS = {
    technical: Code,
    coding: Code,
    sports: Trophy,
    cultural: Music,
    social: Users,
    esports: Zap,
    chess: Brain,
    statistics: Activity,
    quiz: Plus,
};

/* Tints cycle like the design: coral, sky, lavender. */
const TINTS = [
    'text-[#C9381C] [--glass-fill:rgba(255,232,224,.85)]',
    'text-link [--glass-fill:rgba(224,234,255,.9)]',
    'text-[#7849E4] [--glass-fill:rgba(236,228,255,.9)]',
];

const iconFor = (community) => {
    const name = `${community.category} ${community.name}`.toLowerCase();
    const key = Object.keys(ICONS).find((k) => name.includes(k));
    return ICONS[key] || Users;
};

/* The logo admins upload for the community, else an icon picked from its name. */
const CommunityMark = ({ community, index }) =>
    community.image ? (
        <img src={community.image} alt="" loading="lazy" className="size-10 rounded-[14px] object-cover shadow-[0_0_0_2px_#fff,0_6px_12px_-6px_rgba(45,55,95,.4)]" />
    ) : (
        <div className={cn('glass rim-thin relative grid size-10 place-items-center rounded-[14px]', TINTS[index % 3])}>
            {React.createElement(iconFor(community), { 'aria-hidden': true, size: 18, strokeWidth: 2 })}
        </div>
    );

const CommunityCard = ({ community, index }) => {
    return (
        <Card
            as={Link}
            to="/community"
            radius="md"
            padding="sm"
            className="min-w-0 gap-3 text-ink no-underline transition-transform hover:-translate-y-px hover:text-ink"
        >
            <CommunityMark community={community} index={index} />
            <div>
                <CardTitle className="text-base">{community.name}</CardTitle>
                <CardDescription className="mt-1 line-clamp-2 text-[13px] leading-normal">{community.description}</CardDescription>
            </div>
        </Card>
    );
};

const Stories = ({ videos, loading }) => {
    const [playing, setPlaying] = useState(null);
    const video = videos[0];

    return (
        <div className="min-w-0 flex-[1_1_280px]">
            <Eyebrow>Multimedia</Eyebrow>
            <h2 id="stories-h" className="mt-1.5 font-display text-[clamp(24px,2.6vw,32px)] font-semibold leading-[1.15] tracking-[-.02em] text-ink">
                Watch our stories
            </h2>
            <Card padding="frame" radius="lg" className="mt-5">
                <div className="relative h-[210px] overflow-hidden rounded-[20px] bg-[#D9E1EA]">
                    <img
                        src={video ? video.thumbnail : '/glass/avalanche-lake.jpg'}
                        alt=""
                        loading="lazy"
                        className={cn('block size-full object-cover', loading && 'opacity-60')}
                    />
                    {video ? (
                        <Button
                            variant="glass"
                            aria-label={`Play ${video.title}`}
                            onClick={() => setPlaying(video)}
                            className="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 p-0 hover:-translate-y-1/2"
                        >
                            <Play aria-hidden="true" size={20} fill="currentColor" />
                        </Button>
                    ) : (
                        <Button
                            asChild
                            variant="glass"
                            className="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 p-0 hover:-translate-y-1/2"
                        >
                            <a href={SOCIAL_LINKS.youtube} target="_blank" rel="noreferrer" aria-label="Nilgiri House on YouTube">
                                <Play aria-hidden="true" size={20} fill="currentColor" />
                            </a>
                        </Button>
                    )}
                    <div className="glass-panel absolute inset-x-2 bottom-2 truncate rounded-2xl px-3.5 py-2.5 text-[13px] font-semibold [--panel-fill:rgba(255,255,255,.78)]">
                        {loading ? 'Loading stories…' : video ? video.title : 'Our stories live on YouTube'}
                    </div>
                </div>
            </Card>

            <Dialog open={Boolean(playing)} onOpenChange={(open) => !open && setPlaying(null)}>
                <DialogContent size="lg">
                    {playing ? (
                        <>
                            <div className="aspect-video overflow-hidden rounded-[22px] bg-ink">
                                <iframe
                                    src={`https://www.youtube.com/embed/${playing.videoId}?autoplay=1`}
                                    title={playing.title}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="block size-full border-0"
                                />
                            </div>
                            <div className="px-3 pb-2 pt-4 pr-14">
                                <DialogTitle className="text-lg">{playing.title}</DialogTitle>
                                <DialogDescription className="mt-1 text-sm">{playing.description}</DialogDescription>
                            </div>
                        </>
                    ) : null}
                </DialogContent>
            </Dialog>
        </div>
    );
};

const CommunitiesAndStories = ({ communities, communitiesLoading, videos, videosLoading }) => (
    <Section className="flex flex-wrap gap-5" aria-labelledby="flux-h">
        <div className="min-w-0 flex-[999_1_600px]">
            <Eyebrow>Communities</Eyebrow>
            <h2 id="flux-h" className="mt-1.5 font-display text-[clamp(24px,2.6vw,32px)] font-semibold leading-[1.15] tracking-[-.02em] text-ink">
                Join our flux
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {communitiesLoading
                    ? [0, 1, 2].map((i) => <CardSkeleton key={i} className="min-h-[140px] rounded-[22px]" />)
                    : communities.slice(0, 3).map((c, i) => <CommunityCard key={c.id} community={c} index={i} />)}
            </div>
            {!communitiesLoading && communities.length === 0 ? (
                <p className="mt-3 text-sm text-ink-3">Communities will be listed here soon.</p>
            ) : null}
            <Button asChild variant="glass" size="sm" className="mt-5">
                <Link to="/community">Explore all communities</Link>
            </Button>
        </div>
        <Stories videos={videos} loading={videosLoading} />
    </Section>
);

export default CommunitiesAndStories;
