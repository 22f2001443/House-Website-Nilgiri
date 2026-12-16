import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, Search } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';

import { PRIMARY_NAV, STUDENT_NAV } from '@/lib/site-links';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import './editorial.css';

const story = { to: '/field-notes', label: 'Field notes' };
const homeMenu = [...PRIMARY_NAV, story, ...STUDENT_NAV];

function PageMenu({ mobile = false }) {
    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                {mobile ? (
                    <button type="button" className="masthead-mobile masthead-icon" aria-label="Open navigation"><Menu /></button>
                ) : (
                    <button type="button" className="masthead-link">Students</button>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align={mobile ? 'start' : 'end'} className="editorial-menu">
                {(mobile ? homeMenu : STUDENT_NAV).map(({ to, label }) => (
                    <DropdownMenuItem asChild key={to}><Link to={to}>{label}</Link></DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function EventSearch() {
    const navigate = useNavigate();
    function search(event) {
        event.preventDefault();
        const query = new FormData(event.currentTarget).get('q').trim();
        navigate(query ? `/events?q=${encodeURIComponent(query)}` : '/events');
    }

    return (
        <Popover.Root>
            <Popover.Trigger asChild>
                <button className="masthead-icon" type="button" aria-label="Search events"><Search strokeWidth={1.4} /></button>
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Content className="editorial-search" align="end" sideOffset={8} collisionPadding={16} aria-label="Search events">
                    <form role="search" onSubmit={search}>
                        <label htmlFor="masthead-query">Search events</label>
                        <div>
                            <input id="masthead-query" name="q" type="search" placeholder="Event name" />
                            <button type="submit" aria-label="Submit search"><ArrowRight size={18} /></button>
                        </div>
                    </form>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
}

export default function HomeMasthead() {
    return (
        <header className="home-masthead">
            <nav aria-label="Main">
                <div className="masthead-side masthead-desktop">
                    {PRIMARY_NAV.filter(({ to }) => to !== '/').map(({ to, label }) => (
                        <Link key={to} to={to} className="masthead-link">{label}</Link>
                    ))}
                </div>
                <PageMenu mobile />
                <Link to="/" className="home-wordmark" aria-label="Nilgiri House home">Nilgiri<span>House</span></Link>
                <div className="masthead-side masthead-right">
                    <div className="masthead-side masthead-desktop">
                        <Link className="masthead-link" to={story.to}>{story.label}</Link>
                        <PageMenu />
                    </div>
                    <EventSearch />
                </div>
            </nav>
        </header>
    );
}
