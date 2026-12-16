import React from 'react';

import { fetchAchievements, fetchCommunities, fetchEvents, fetchMeetups, fetchVideos } from '@/api/public';
import { useAsync } from '@/hooks/use-async';
import { Page } from '@/components/site/layout';
import HomeHero from '@/components/home/HomeHero';
import ForestNotes from '@/components/home/ForestNotes';
import UpcomingEvents from '@/components/home/UpcomingEvents';
import CommunitiesAndStories from '@/components/home/CommunitiesAndStories';
import HallOfFame from '@/components/home/HallOfFame';
import PulseInvite from '@/components/home/PulseInvite';

const NO_EVENTS = { upcoming: [], past: [] };

const Home = () => {
    const events = useAsync(fetchEvents, [], NO_EVENTS);
    const meetups = useAsync(fetchMeetups, [], []);
    const communities = useAsync(fetchCommunities, [], []);
    const achievements = useAsync(() => fetchAchievements(3), [], []);
    const videos = useAsync(fetchVideos, [], []);

    const upcoming = events.data.upcoming;

    return (
        <Page className="p-0 sm:pt-0">
            <HomeHero nextEvent={upcoming[0] || null} loading={events.loading} />
            <ForestNotes />
            <UpcomingEvents
                events={upcoming}
                eventsLoading={events.loading}
                meetups={meetups.data}
                meetupsLoading={meetups.loading}
            />
            <CommunitiesAndStories
                communities={communities.data}
                communitiesLoading={communities.loading}
                videos={videos.data}
                videosLoading={videos.loading}
            />
            <HallOfFame achievements={achievements.data} loading={achievements.loading} />
            <PulseInvite />
        </Page>
    );
};

export default Home;
