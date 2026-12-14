import React, { useState } from 'react';
import { AlignLeft, Plus, Sparkles, Star } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input, SearchField } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Page, Section } from '@/components/site/layout';

/*
 * /ui — the "Liquid glass components" board from the design canvas,
 * rebuilt with the real components in src/components/ui.
 */

/* The board's dialog cards carry a round glass disc top-right: the close
   button. Here it is a picture of one, so it is hidden from assistive tech. */
const CloseDisc = () => (
    <span aria-hidden="true" className="glass rim-heavy absolute right-5 top-5 size-[46px] rounded-full [--glass-fill:rgba(255,255,255,.18)]" />
);

const Swatch = ({ className, label }) => (
    <div className="min-w-0 flex-1">
        <div className={cn('relative h-10 w-full rounded-full', className)} />
        <div className="mt-2 text-[13px] text-ink-2">{label}</div>
    </div>
);

const PulseDialog = () => (
    <Dialog>
        <DialogTrigger asChild>
            <Button variant="purple" className="mt-auto h-[62px] text-[19px]">Connect now</Button>
        </DialogTrigger>
        <DialogContent size="sm">
            <DialogHeader>
                <DialogTitle>Join the WhatsApp Pulse</DialogTitle>
                <DialogDescription>Get instant signals and mission updates from the house.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
                <Button asChild variant="purple" className="w-full">
                    <a href="https://forms.gle/2pD2dE5NWqxX57gu8" target="_blank" rel="noreferrer">Connect now</a>
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);

const RegisterDialog = () => (
    <Dialog>
        <DialogTrigger asChild>
            <Button variant="glass" size="sm" className="mt-auto self-start">Open</Button>
        </DialogTrigger>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Register for event</DialogTitle>
                <DialogDescription>Glass dialog, default size. Escape, the close button or a click outside closes it.</DialogDescription>
            </DialogHeader>
            <div className="mt-6 flex flex-col gap-3">
                <label htmlFor="ui-reg-name" className="text-sm font-medium text-ink-2">Your name</label>
                <Input id="ui-reg-name" placeholder="Name as on your IITM ID" />
            </div>
            <DialogFooter>
                <Button variant="blue">Register</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);

const UiKitPage = () => {
    const [remind, setRemind] = useState(true);
    const [region, setRegion] = useState('kolkata');

    return (
        <Page>
            <Section className="pt-8">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h1 className="font-display text-[clamp(48px,6vw,68px)] font-bold tracking-[-.035em] text-ink">liquid glass</h1>
                    <p className="font-display text-[34px] text-ink">Nilgiri House</p>
                </div>

                {/* Row 1: buttons and search */}
                <div className="mt-10 flex flex-wrap items-center gap-6">
                    <Button variant="red" size="xl" className="w-[280px]">Join the Pulse</Button>
                    <Button variant="blue" size="xl" className="w-[268px]">Search events…</Button>
                    <Button variant="glass" size="xl" className="w-[214px] font-display">Icon button</Button>
                    <SearchField size="lg" label="Search communities" placeholder="Search communities" className="min-w-[280px] flex-1" />
                </div>

                <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_272px_276px]">
                    {/* Left column: select, field, switch, tabs, register modal */}
                    <div className="flex flex-col gap-6">
                        <Select value={region} onValueChange={setRegion}>
                            <SelectTrigger size="lg" aria-label="Region" className="w-full">
                                <span className="text-ink">Region</span>
                                <span className="ml-auto text-ink-3">
                                    <SelectValue />
                                </span>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="kolkata">Kolkata</SelectItem>
                                <SelectItem value="mumbai">Mumbai</SelectItem>
                                <SelectItem value="delhi">Delhi</SelectItem>
                            </SelectContent>
                        </Select>

                        <div className="flex flex-wrap gap-6">
                            <div className="min-w-[260px] flex-1">
                                <label htmlFor="ui-text" className="sr-only">Text field</label>
                                <Input
                                    id="ui-text"
                                    size="lg"
                                    placeholder="Text field"
                                    trailing={<Sparkles aria-hidden="true" size={24} className="shrink-0 text-ink-2" />}
                                />
                            </div>
                            <div className="glass rim-heavy relative flex h-[76px] min-w-[260px] flex-1 items-center justify-between rounded-full pl-[30px] pr-[11px]">
                                <label htmlFor="ui-remind" className="text-[21px]">Remind me</label>
                                <Switch id="ui-remind" size="lg" checked={remind} onCheckedChange={setRemind} />
                            </div>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2">
                            <Card variant="glass" radius="lg" padding="none" className="min-h-[162px] px-7 py-[26px] [--glass-fill:rgba(255,255,255,.72)]">
                                <h2 className="font-display text-[22px] font-semibold">Tabs</h2>
                                <p className="mt-1.5 text-[19px] text-ink-2">Hover state</p>
                                <RadioGroup defaultValue="on" aria-label="Selected" className="absolute right-[26px] top-[26px]">
                                    <RadioGroupItem value="on" aria-label="On" />
                                </RadioGroup>
                                <Tabs defaultValue="all" className="mt-5 gap-0">
                                    <TabsList aria-label="Example tabs">
                                        <TabsTrigger value="all">All</TabsTrigger>
                                        <TabsTrigger value="online">Online</TabsTrigger>
                                        <TabsTrigger value="offline">Offline</TabsTrigger>
                                    </TabsList>
                                </Tabs>
                            </Card>

                            <Card variant="glass" radius="lg" padding="none" className="min-h-[228px] gap-4 px-7 py-[26px]">
                                <CloseDisc />
                                <div>
                                    <h2 className="font-display text-[22px] font-semibold">Modal</h2>
                                    <p className="mt-1.5 text-[19px] text-ink-2">Register for event</p>
                                </div>
                                <RegisterDialog />
                            </Card>
                        </div>
                    </div>

                    {/* Middle column: share card, enabled-states card */}
                    <div className="flex flex-col gap-6">
                        <Card variant="glass" radius="lg" padding="none" className="px-6 py-[22px]">
                            <h2 className="font-display text-[22px] font-semibold">Share</h2>
                            <div className="mt-[18px] flex gap-3.5">
                                <Button variant="tile-peach" size="tile" aria-label="Save to favourites">
                                    <Star aria-hidden="true" size={28} fill="#E2452B" stroke="#E2452B" />
                                </Button>
                                <Button variant="tile" size="tile" aria-label="Add to calendar">
                                    <Plus aria-hidden="true" size={28} strokeWidth={2.6} className="text-[#2867E2]" />
                                </Button>
                                <Button variant="tile" size="tile" aria-label="More options">
                                    <AlignLeft aria-hidden="true" size={28} strokeWidth={2.8} />
                                </Button>
                            </div>
                        </Card>
                        <Card variant="glass" radius="lg" padding="none" className="min-h-[228px] gap-4 px-7 py-[26px]">
                            <CloseDisc />
                            <div>
                                <h2 className="font-display text-[22px] font-semibold">Card</h2>
                                <p className="mt-1.5 text-[19px] text-ink-2">Enabled states</p>
                            </div>
                            <div className="mt-auto flex flex-wrap items-center gap-2">
                                <Badge dot="live">Online</Badge>
                                <Badge dot="away">Offline</Badge>
                            </div>
                        </Card>
                    </div>

                    {/* Right column: the Pulse modal */}
                    <Card
                        variant="glass"
                        radius="xl"
                        padding="none"
                        className="min-h-[436px] px-[26px] py-7 [--glass-fill:radial-gradient(95%_38%_at_50%_100%,rgba(150,105,255,.32),rgba(150,105,255,0)_72%),linear-gradient(180deg,rgba(255,255,255,.5),rgba(236,240,247,.3))]"
                    >
                        <CloseDisc />
                        <h2 className="font-display text-2xl font-semibold">Modal</h2>
                        <p className="mt-2 text-[19px] leading-snug text-ink-2">Join the WhatsApp Pulse</p>
                        <p className="mt-3.5 text-[15px] leading-normal text-ink-3">Get instant signals and mission updates from the house.</p>
                        <PulseDialog />
                    </Card>
                </div>

                {/* Avatars */}
                <Card variant="glass" radius="lg" padding="none" className="mt-6 flex-row flex-wrap items-center gap-6 px-[30px] py-6 [--glass-fill:rgba(255,255,255,.7)]">
                    <h2 className="font-display text-lg font-semibold">Avatars</h2>
                    <Avatar tone="purple" size="xl"><AvatarFallback>AD</AvatarFallback></Avatar>
                    <Avatar tone="blue" size="lg"><AvatarFallback>AG</AvatarFallback></Avatar>
                    <Avatar tone="red"><AvatarFallback>KP</AvatarFallback></Avatar>
                    <Badge size="lg" dot="live">The Blue Mountains · IIT Madras BS</Badge>
                </Card>

                {/* Build notes */}
                <Card variant="glass" radius="lg" padding="none" className="mt-6 flex-row flex-wrap items-center gap-7 px-[30px] py-6 [--glass-fill:rgba(255,255,255,.7)]">
                    <div className="min-w-[260px] flex-[1.3]">
                        <h2 className="font-display text-lg font-semibold">Build notes</h2>
                        <p className="mt-1.5 text-sm leading-normal text-ink-2">
                            Clear glass: white 58% to 36%, blur 16px, saturate 165%, iridescent rim (--t), inner top highlight.
                            Gloss: candy fill, warm corner bloom, top shine, coloured shadow under.
                        </p>
                    </div>
                    <div className="flex min-w-[300px] flex-[2] gap-3.5">
                        <Swatch className="gloss gloss-red" label="#DD3022 to #FFB24C" />
                        <Swatch className="gloss gloss-blue" label="#2457E8 to #62D2FA" />
                        <Swatch className="gloss gloss-purple" label="#7F4FF0 to #D69EFB" />
                        <Swatch className="gloss-on" label="#47E39B to #1BB86B" />
                    </div>
                </Card>
            </Section>
        </Page>
    );
};

export default UiKitPage;
