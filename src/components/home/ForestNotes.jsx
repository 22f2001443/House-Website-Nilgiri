import React from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Section, SectionHeading } from '@/components/site/layout';
import { PhotoCard } from '@/components/site/bits';

const PLATES = [
    { src: '/glass/tea-gardens.jpg', alt: 'Tea gardens on rolling hills', title: 'Emerald Slopes', subtitle: 'Tea Gardens' },
    { src: '/glass/mountain-railway.jpg', alt: 'Nilgiri mountain railway crossing a stone bridge', title: 'The Mountain Railway', subtitle: 'Mettuppalaiyam Line' },
    { src: '/glass/nilgiri-tahr.jpg', alt: 'A Nilgiri tahr on a grassy slope', title: 'The Nilgiri Tahr', subtitle: 'Rajamalai Cliffs' },
    { src: '/glass/neelakurinji.jpg', alt: 'Neelakurinji flowers in bloom', title: 'Neelakurinji', subtitle: 'The Twelve-Year Bloom' },
];

const ForestNotes = () => (
    <Section aria-labelledby="forest-h">
        <SectionHeading
            eyebrow="Field notes"
            title="Know the forest"
            id="forest-h"
            action={
                <Button asChild variant="glass">
                    <Link to="/field-notes">Open the sketchbook</Link>
                </Button>
            }
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLATES.map((plate) => (
                <PhotoCard key={plate.title} height="h-[220px]" {...plate} />
            ))}
        </div>
    </Section>
);

export default ForestNotes;
