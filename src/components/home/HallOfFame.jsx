import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Star, Trophy } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Section, SectionHeading } from '@/components/site/layout';
import { CardSkeleton } from '@/components/site/bits';

/* Purple trophy, red star, blue medal: the design's three gloss orbs. */
const ORBS = [
    { tone: 'gloss-purple', Icon: Trophy },
    { tone: 'gloss-red', Icon: Star },
    { tone: 'gloss-blue', Icon: Award },
];

const monthYear = (date) => (date ? date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '');

export const AchievementRow = ({ achievement, index }) => {
    const { tone, Icon } = ORBS[index % ORBS.length];
    const meta = [achievement.studentName, monthYear(achievement.date)].filter(Boolean).join(' · ');
    return (
        <Card radius="md" padding="sm" className="flex-row items-center gap-3.5">
            <span className={cn('gloss relative grid size-11 shrink-0 place-items-center rounded-full', tone)}>
                <Icon aria-hidden="true" size={18} strokeWidth={2} />
            </span>
            <span className="min-w-0">
                <span className="block text-[15px] font-semibold leading-snug text-ink">{achievement.title}</span>
                {meta ? <span className="mt-0.5 block text-xs text-ink-3">{meta}</span> : null}
            </span>
        </Card>
    );
};

const HallOfFame = ({ achievements, loading }) => (
    <Section aria-labelledby="fame-h">
        <SectionHeading
            eyebrow="Achievements"
            title="Hall of Fame"
            id="fame-h"
            action={
                <Button asChild variant="glass">
                    <Link to="/achievements">See every achievement</Link>
                </Button>
            }
        />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {loading
                ? [0, 1, 2].map((i) => <CardSkeleton key={i} className="min-h-[76px] rounded-[22px]" />)
                : achievements.slice(0, 3).map((a, i) => <AchievementRow key={a.id} achievement={a} index={i} />)}
        </div>
        {!loading && achievements.length === 0 ? (
            <p className="mt-3 text-sm text-ink-3">The forest is quiet now, come back later to check.</p>
        ) : null}
    </Section>
);

export default HallOfFame;
