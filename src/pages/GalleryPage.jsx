import React from 'react';
import { ImageIcon } from 'lucide-react';

import { Page, PageHeader, Section } from '@/components/site/layout';
import { EmptyState } from '@/components/site/bits';

const GalleryPage = () => (
    <Page>
        <PageHeader eyebrow="Moments" title="Gallery" lead="Photographs from house events and meetups." />
        <Section className="pt-4">
            <EmptyState icon={ImageIcon} title="No photos yet">
                Photos from house events will appear here.
            </EmptyState>
        </Section>
    </Page>
);

export default GalleryPage;
