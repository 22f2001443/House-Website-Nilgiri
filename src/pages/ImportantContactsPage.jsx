import React, { useEffect, useState } from 'react';
import { Check, Copy, Mail, Users } from 'lucide-react';

import { getLeadershipPriority, sortByLeadershipPriority } from '../lib/councilPriority';
import { fetchContacts } from '@/api/public';
import { useAsync } from '@/hooks/use-async';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Page, PageHeader, Section } from '@/components/site/layout';
import { CardSkeleton, EmptyState } from '@/components/site/bits';

/*
 * /important-contacts — the student body directory from Admin → Contacts,
 * grouped by role: UHC first, then by leadership priority, then A–Z.
 */

const TONES = ['purple', 'blue', 'red'];

const initials = (name = '') =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase() || '?';

const groupByRole = (contacts) => {
    const groups = contacts.reduce((acc, c) => {
        (acc[c.role] ||= []).push(c);
        return acc;
    }, {});
    return Object.entries(groups)
        .sort(([a], [b]) => {
            if ((a === 'UHC') !== (b === 'UHC')) return a === 'UHC' ? -1 : 1;
            if ((a === 'Other') !== (b === 'Other')) return a === 'Other' ? 1 : -1;
            return getLeadershipPriority(a) - getLeadershipPriority(b) || a.localeCompare(b);
        })
        .map(([role, items]) => ({ role, items: sortByLeadershipPriority(items, (c) => c.role) }));
};

const CopyEmail = ({ email }) => {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        if (!copied) return undefined;
        const t = setTimeout(() => setCopied(false), 2000);
        return () => clearTimeout(t);
    }, [copied]);

    return (
        <Button
            variant="glass"
            size="icon-sm"
            className="size-8 rim-thin"
            aria-label={copied ? 'Email copied' : `Copy ${email}`}
            onClick={async () => {
                try {
                    await navigator.clipboard.writeText(email);
                    setCopied(true);
                } catch {
                    window.prompt('Copy this email', email);
                }
            }}
        >
            {copied ? <Check aria-hidden="true" size={14} className="text-leaf" /> : <Copy aria-hidden="true" size={14} />}
        </Button>
    );
};

const ContactCard = ({ contact, tone }) => (
    <Card as="article" radius="md" padding="none" className="flex-row items-center gap-3 px-3.5 py-3">
        <Avatar tone={tone}>
            <AvatarFallback>{initials(contact.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[.1em] text-leaf">{contact.role}</p>
            <h3 className="truncate text-[15px] font-semibold text-ink">{contact.name || contact.role}</h3>
            {contact.email ? (
                <a
                    href={`mailto:${contact.email}`}
                    className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-link no-underline hover:text-link-hover"
                >
                    <Mail aria-hidden="true" size={13} className="shrink-0" />
                    <span className="truncate">{contact.email}</span>
                </a>
            ) : null}
        </div>
        {contact.email ? <CopyEmail email={contact.email} /> : null}
    </Card>
);

const ImportantContactsPage = () => {
    const { data: contacts, loading, error } = useAsync(fetchContacts, [], []);
    const groups = groupByRole(contacts);

    return (
        <Page>
            <PageHeader
                eyebrow="Student essentials"
                title="Important contacts"
                lead="Who to write to: the Secretary, Deputy Secretary, Web Admin and the other student body roles."
            />

            <div aria-live="polite" aria-busy={loading}>
                {loading ? (
                    <Section className="pt-4">
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-3">
                            {[0, 1, 2].map((i) => <CardSkeleton key={i} className="min-h-[70px] rounded-[22px]" />)}
                        </div>
                    </Section>
                ) : error || !groups.length ? (
                    <Section className="pt-4">
                        <EmptyState icon={Users} title={error ? "Contacts couldn't be loaded" : 'No contacts yet'}>
                            {error ? 'Please try again in a little while.' : 'The forest is quiet now, come back later to check.'}
                        </EmptyState>
                    </Section>
                ) : (
                    /* One grid in role order; each card names its role. */
                    <Section className="pt-4">
                        <h2 className="sr-only">Contacts by role</h2>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-3">
                            {groups.flatMap((group, gi) =>
                                group.items.map((contact) => (
                                    <ContactCard key={contact.id} contact={contact} tone={TONES[gi % TONES.length]} />
                                ))
                            )}
                        </div>
                    </Section>
                )}
            </div>
        </Page>
    );
};

export default ImportantContactsPage;
