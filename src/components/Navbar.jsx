import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu } from 'lucide-react';

import { cn } from '@/lib/utils';
import { PRIMARY_NAV, PULSE_FORM_URL, STUDENT_NAV } from '@/lib/site-links';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const linkClass = (active) =>
    cn(
        'relative inline-flex min-h-9 items-center rounded-full px-3.5 text-ink-2 no-underline transition-colors hover:bg-white/55 hover:text-ink',
        active && 'glass rim-thin px-4 text-ink hover:bg-transparent'
    );

const Crest = () => (
    <Link to="/" aria-label="Nilgiri House home" className="flex shrink-0 items-center gap-2.5 text-ink no-underline hover:text-ink">
        <img src="/nilgiri.webp" alt="" width="36" height="36" className="block size-9 rounded-full" />
        <span className="flex flex-col leading-[1.15]">
            <span className="font-crest text-[15px] font-bold tracking-[.06em]">NILGIRI HOUSE</span>
            <span className="text-[11px] tracking-[.03em] text-ink-4">IIT Madras BS Degree</span>
        </span>
    </Link>
);

const StudentsMenu = ({ active }) => (
    <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
            <button type="button" className={cn(linkClass(active), 'cursor-pointer gap-1.5 border-0 bg-transparent font-[inherit] text-[length:inherit]')}>
                Students <ChevronDown aria-hidden="true" size={14} strokeWidth={2} />
            </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
            {STUDENT_NAV.map((item) => (
                <DropdownMenuItem key={item.to} asChild>
                    <Link to={item.to}>{item.label}</Link>
                </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
    </DropdownMenu>
);

const MobileMenu = () => {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    const rowClass = ({ isActive }) =>
        cn(
            'flex min-h-11 items-center rounded-2xl px-4 text-[15px] font-medium text-ink-2 no-underline hover:bg-white/70 hover:text-ink',
            isActive && 'bg-white/90 font-semibold text-ink shadow-[0_0_0_1px_rgba(255,255,255,.95),0_8px_16px_-10px_rgba(45,55,95,.35)]'
        );

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="glass" size="icon-sm" className="rim-thin lg:hidden" aria-label="Open menu">
                    <Menu aria-hidden="true" size={18} />
                </Button>
            </DialogTrigger>
            <DialogContent size="sm" className="top-4 max-h-[calc(100dvh-32px)] translate-y-0 p-4 sm:top-6">
                <DialogTitle className="px-3 pt-2 text-lg">Menu</DialogTitle>
                <DialogDescription className="sr-only">Pages of the Nilgiri House site</DialogDescription>
                <nav aria-label="Mobile" className="mt-3 flex flex-col gap-0.5">
                    {PRIMARY_NAV.map((item) => (
                        <NavLink key={item.to} to={item.to} end={item.end} className={rowClass} onClick={close}>
                            {item.label}
                        </NavLink>
                    ))}
                    <p className="mb-1 mt-3 px-4 text-[11px] font-semibold uppercase tracking-[.1em] text-ink-4">Students</p>
                    {STUDENT_NAV.map((item) => (
                        <NavLink key={item.to} to={item.to} className={rowClass} onClick={close}>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
                <Button asChild variant="purple" className="mt-4 w-full">
                    <a href={PULSE_FORM_URL} target="_blank" rel="noreferrer" onClick={close}>
                        Join Pulse
                    </a>
                </Button>
            </DialogContent>
        </Dialog>
    );
};

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const { pathname } = useLocation();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const studentsActive = STUDENT_NAV.some((item) => pathname.startsWith(item.to));

    return (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-3 font-ui text-ink sm:px-8 sm:pt-4">
            <nav
                aria-label="Main"
                className={cn(
                    'glass rim-thin pointer-events-auto relative mx-auto flex max-w-wrap items-center gap-3 rounded-full py-1.5 pl-2 pr-1.5 transition-[background] duration-300 sm:gap-4',
                    scrolled && '[--glass-fill:linear-gradient(180deg,rgba(255,255,255,.82),rgba(244,246,251,.7))]'
                )}
            >
                <Crest />
                <div className="ml-auto hidden items-center gap-0.5 text-sm font-medium lg:flex">
                    {PRIMARY_NAV.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) => linkClass(isActive)}
                        >
                            {item.label}
                        </NavLink>
                    ))}
                    <StudentsMenu active={studentsActive} />
                </div>
                <Button asChild variant="purple" size="sm" className="ml-auto hidden sm:inline-flex lg:ml-0">
                    <a href={PULSE_FORM_URL} target="_blank" rel="noreferrer">
                        Join Pulse
                    </a>
                </Button>
                <div className="ml-auto sm:ml-0">
                    <MobileMenu />
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
