import React, { useMemo, useState } from 'react';
import { Award, Star, Trophy } from 'lucide-react';

import { cn } from '@/lib/utils';
import { fetchAchievements } from '@/api/public';
import { useAsync } from '@/hooks/use-async';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Page, PageHeader, Section } from '@/components/site/layout';
import { CardSkeleton, EmptyState } from '@/components/site/bits';

const ALL = '__all__';
const ORBS = [
    { tone: 'gloss-purple', Icon: Trophy },
    { tone: 'gloss-red', Icon: Star },
    { tone: 'gloss-blue', Icon: Award },
];

const monthYear = (date) => (date ? date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '');

const AchievementCard = ({ achievement, index }) => {
    const { tone, Icon } = ORBS[index % ORBS.length];
    const meta = [achievement.studentName, monthYear(achievement.date)].filter(Boolean).join(' · ');
    return (
        <Card as="article" padding={achievement.image ? 'frame' : 'default'} className="gap-3">
            {achievement.image ? (
                <div className="h-[160px] overflow-hidden rounded-[20px] bg-[#D9E1EA]">
                    <img src={achievement.image} alt="" loading="lazy" className="block size-full object-cover" />
                </div>
            ) : null}
            <div className={cn('flex flex-col gap-2.5', achievement.image && 'px-3 pb-2.5 pt-1')}>
                <div className="flex items-center justify-between gap-3">
                    <span className={cn('gloss relative grid size-11 shrink-0 place-items-center rounded-full', tone)}>
                        <Icon aria-hidden="true" size={18} strokeWidth={2} />
                    </span>
                    {achievement.category ? <Badge>{achievement.category}</Badge> : null}
                </div>
                <CardTitle>{achievement.title}</CardTitle>
                {achievement.description ? (
                    <CardDescription className="line-clamp-3">{achievement.description}</CardDescription>
                ) : null}
                {meta ? <p className="text-[13px] font-medium text-ink-2">{meta}</p> : null}
            </div>
        </Card>
    );
};

const Achievements = () => {
    const { data: achievements, loading } = useAsync(() => fetchAchievements(100), [], []);
    const [category, setCategory] = useState(ALL);

    const categories = useMemo(
        () => [...new Set(achievements.map((a) => a.category).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
        [achievements]
    );
    const list = category === ALL ? achievements : achievements.filter((a) => a.category === category);

    return (
        <Page>
            <PageHeader
                eyebrow="Hall of Fame"
                title="The Nilgiri legacy"
                lead="Wins, ranks and recognition earned by members of the house."
            >
                {categories.length > 1 ? (
                    <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger aria-label="Category" className="min-w-[200px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>All categories</SelectItem>
                            {categories.map((c) => (
                                <SelectItem key={c} value={c}>
                                    {c}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ) : null}
            </PageHeader>

            <Section className="pt-4">
                {loading ? (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4">
                        {[0, 1, 2].map((i) => <CardSkeleton key={i} />)}
                    </div>
                ) : list.length ? (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4">
                        {list.map((a, i) => (
                            <AchievementCard key={a.id} achievement={a} index={i} />
                        ))}
                    </div>
                ) : (
                    <EmptyState title="Nothing here yet">The forest is quiet now, come back later to check.</EmptyState>
                )}
            </Section>
        </Page>
    );
};

export default Achievements;
