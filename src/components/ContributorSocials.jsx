import React from 'react';
import { Github, Globe, Instagram, Link2, Linkedin, Mail, MessagesSquare, Music2, PenLine, Phone, Send, Twitter, Youtube } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const PLATFORM_ICONS = {
    github: Github,
    gitlab: Github,
    linkedin: Linkedin,
    portfolio: Globe,
    website: Globe,
    web: Globe,
    instagram: Instagram,
    twitter: Twitter,
    x: Twitter,
    youtube: Youtube,
    email: Mail,
    mail: Mail,
    discord: MessagesSquare,
    telegram: Send,
    whatsapp: Phone,
    medium: PenLine,
    spotify: Music2,
};

const platformKey = (platform = '') => String(platform).toLowerCase().trim();

const LABELS = { github: 'GitHub', gitlab: 'GitLab', linkedin: 'LinkedIn', youtube: 'YouTube', whatsapp: 'WhatsApp', x: 'X' };

const platformLabel = (platform = '') => {
    const key = platformKey(platform);
    if (LABELS[key]) return LABELS[key];
    if (['portfolio', 'website', 'web'].includes(key)) return 'Website';
    const label = key.replace(/[-_]/g, ' ');
    return label ? label.charAt(0).toUpperCase() + label.slice(1) : 'Link';
};

/* Only web and mail links are rendered; anything else in the YAML is skipped. */
const safeUrl = (url = '') => (/^(https?:|mailto:)/i.test(url.trim()) ? url.trim() : null);

/*
 * A contributor's links from contributors.yml: round glass icons on cards,
 * labelled glass pills on the profile page (`withLabels`).
 */
const ContributorSocials = ({ socials = [], withLabels = false, name, className }) => {
    const links = socials.map((s) => ({ ...s, href: safeUrl(s.url) })).filter((s) => s.href);
    if (!links.length) return null;

    return (
        <ul className={cn('m-0 flex list-none flex-wrap p-0', withLabels ? 'gap-2' : 'gap-1.5', className)}>
            {links.map((s, i) => {
                const Icon = PLATFORM_ICONS[platformKey(s.platform)] || Link2;
                const label = platformLabel(s.platform);
                return (
                    <li key={`${s.platform}-${i}`}>
                        <Button
                            asChild
                            variant="glass"
                            size={withLabels ? 'sm' : 'icon-sm'}
                            className={withLabels ? 'rim-thin' : 'size-8 rim-thin'}
                        >
                            <a
                                href={s.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={withLabels ? undefined : name ? `${name} on ${label}` : label}
                            >
                                <Icon aria-hidden="true" size={withLabels ? 15 : 14} />
                                {withLabels ? label : null}
                            </a>
                        </Button>
                    </li>
                );
            })}
        </ul>
    );
};

export default ContributorSocials;
