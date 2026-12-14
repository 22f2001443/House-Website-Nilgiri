import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExternalLink, Instagram, Linkedin, Mail, Youtube } from 'lucide-react';

import { cn } from '@/lib/utils';
import { CONTACT_EMAIL, QUICK_NAV, RESOURCE_LINKS, SOCIAL_LINKS } from '@/lib/site-links';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const socialTile =
    'glass rim-thin relative grid size-10 place-items-center rounded-[14px] no-underline transition-transform hover:-translate-y-px';

const footerLink = 'text-sm text-ink-2 no-underline hover:text-link-hover';

/* Home page: the full footer panel. */
const FullFooter = ({ year }) => (
    <Card as="div" radius="xl" padding="none" className="p-6 [--panel-fill:rgba(255,255,255,.6)] sm:p-8">
        <div className="flex flex-wrap gap-8">
            <div className="min-w-0 flex-[1_1_280px]">
                <div className="flex items-center gap-3">
                    <img src="/nilgiri.webp" alt="" width="48" height="48" className="size-12 rounded-full" />
                    <div>
                        <div className="font-crest text-[17px] font-bold tracking-[.06em] text-ink">NILGIRI HOUSE</div>
                        <div className="text-xs text-ink-3">IIT Madras BS Degree</div>
                    </div>
                </div>
                <div className="mt-5 flex gap-2.5">
                    <a href={SOCIAL_LINKS.youtube} target="_blank" rel="noreferrer" aria-label="Nilgiri House on YouTube" className={cn(socialTile, 'text-[#C9381C] [--glass-fill:rgba(255,236,230,.85)] hover:text-[#C9381C]')}>
                        <Youtube aria-hidden="true" size={18} />
                    </a>
                    <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" aria-label="Nilgiri House on Instagram" className={cn(socialTile, 'text-link hover:text-link')}>
                        <Instagram aria-hidden="true" size={18} />
                    </a>
                    <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noreferrer" aria-label="Nilgiri House on LinkedIn" className={cn(socialTile, 'text-ink hover:text-ink')}>
                        <Linkedin aria-hidden="true" size={18} />
                    </a>
                </div>
            </div>

            <nav aria-labelledby="footer-quick" className="min-w-0 flex-[1_1_160px]">
                <h2 id="footer-quick" className="font-display text-sm font-semibold text-ink">Quick Navigation</h2>
                <ul className="mt-3 flex list-none flex-col gap-2 p-0">
                    {QUICK_NAV.map((item) => (
                        <li key={item.label}>
                            <Link to={item.to} className={footerLink}>{item.label}</Link>
                        </li>
                    ))}
                </ul>
            </nav>

            <nav aria-labelledby="footer-resources" className="min-w-0 flex-[1_1_160px]">
                <h2 id="footer-resources" className="font-display text-sm font-semibold text-ink">Resource Hub</h2>
                <ul className="mt-3 flex list-none flex-col gap-2 p-0">
                    {RESOURCE_LINKS.map((item) => (
                        <li key={item.label}>
                            <a href={item.href} target="_blank" rel="noreferrer" className={cn(footerLink, 'inline-flex items-center gap-1.5')}>
                                {item.label}
                                <ExternalLink aria-hidden="true" size={12} className="text-ink-4" />
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="min-w-0 flex-[1_1_240px]">
                <h2 className="font-display text-sm font-semibold text-ink">Communications</h2>
                <a href={`mailto:${CONTACT_EMAIL}`} className="mt-3 flex items-start gap-2 break-all text-sm text-link no-underline hover:text-link-hover">
                    <Mail aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
                    {CONTACT_EMAIL}
                </a>
                <Button asChild variant="glass" size="sm" className="mt-4">
                    <Link to="/admin">Admin portal</Link>
                </Button>
            </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-ink/10 pt-5 text-xs text-ink-4">
            <span>
                © {year} Nilgiri House · Made by the{' '}
                <Link to="/contributors" className="font-medium text-ink-2 no-underline hover:text-link-hover">
                    Nilgiri WebOps team
                </Link>
            </span>
            <span>Nilgiri photos: Wikimedia Commons contributors (CC BY, CC BY-SA, CC0)</span>
        </div>
    </Card>
);

/* Inner pages: a single glass pill. */
const CompactFooter = ({ year }) => (
    <div className="glass rim-thin relative flex flex-wrap items-center justify-between gap-3 rounded-3xl py-2 pl-2 pr-5 text-[13px] text-ink-3 sm:rounded-full">
        <span className="flex items-center gap-2.5">
            <img src="/nilgiri.webp" alt="" width="32" height="32" className="size-8 rounded-full" />
            <span>
                © {year} · Made by the{' '}
                <Link to="/contributors" className="font-medium text-ink-2 no-underline hover:text-link-hover">
                    Nilgiri WebOps team
                </Link>
            </span>
        </span>
        <a href={`mailto:${CONTACT_EMAIL}`} className="break-all text-link no-underline hover:text-link-hover">
            {CONTACT_EMAIL}
        </a>
    </div>
);

const Footer = () => {
    const { pathname } = useLocation();
    const year = new Date().getFullYear();
    const full = pathname === '/';

    return (
        <footer className={cn('mx-auto w-full max-w-wrap px-4 pb-8 font-ui text-ink sm:px-8', full ? 'pt-4' : 'pt-0')}>
            {full ? <FullFooter year={year} /> : <CompactFooter year={year} />}
        </footer>
    );
};

export default Footer;
