import React from 'react';

import { PULSE_FORM_URL, SOCIAL_LINKS } from '@/lib/site-links';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Section } from '@/components/site/layout';

const PulseInvite = () => (
    <Section id="pulse" aria-labelledby="pulse-h">
        <div className="relative flex min-h-[300px] items-center overflow-hidden rounded-[30px] bg-[#BFD6F2] p-4 sm:rounded-[36px] sm:p-10">
            <img
                src="/glass/blue-hills.jpg"
                alt=""
                loading="lazy"
                className="absolute inset-0 block size-full object-cover object-[center_30%]"
            />
            <Card radius="lg" padding="none" className="max-w-[480px] p-5 [--panel-fill:rgba(255,255,255,.7)] sm:p-7">
                <h2 id="pulse-h" className="font-display text-[clamp(24px,2.6vw,30px)] font-semibold leading-tight tracking-[-.02em] text-ink">
                    Join the WhatsApp Pulse
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-ink-2">
                    Get instant signals, mission updates, and stay synchronized with the Nilgiri ecosystem.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                    <Button asChild variant="red">
                        <a href={PULSE_FORM_URL} target="_blank" rel="noreferrer">Connect now</a>
                    </Button>
                    <Button asChild variant="glass">
                        <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer">Follow on Instagram</a>
                    </Button>
                </div>
            </Card>
        </div>
    </Section>
);

export default PulseInvite;
