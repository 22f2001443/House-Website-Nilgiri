import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { calendarUrl, shortDate } from '@/api/public';
import { PULSE_FORM_URL } from '@/lib/site-links';

export default function HomeHero({ nextEvent, loading }) {
    const calendar = nextEvent && calendarUrl(nextEvent);

    return (
        <>
            <section className="editorial-cover" aria-labelledby="home-title">
                <img className="cover-photo" src="/nilgiri-fieldwork.webp" width="1536" height="1024"
                    alt="Illustrated field scene of two students working a video camera in the Nilgiri hills"
                    fetchPriority="high" />
                <div className="cover-copy">
                    <h1 id="home-title">A home for the students of IIT Madras BS.</h1>
                    <div className="cover-actions">
                        <Link className="cover-action" to="/events">Explore events <ArrowRight /></Link>
                        <a className="cover-action secondary" href={PULSE_FORM_URL} target="_blank" rel="noreferrer">Join Pulse <ArrowRight /></a>
                    </div>
                </div>
            </section>
            {nextEvent && !loading && (
                <aside className="editorial-next" aria-label="Next event">
                    <span>Next up</span>
                    <Link to={`/events?event=${encodeURIComponent(nextEvent.id)}`}>{nextEvent.title} · {shortDate(nextEvent.date)}</Link>
                    {calendar && <a href={calendar} target="_blank" rel="noreferrer">Add to calendar ↗</a>}
                </aside>
            )}
        </>
    );
}
