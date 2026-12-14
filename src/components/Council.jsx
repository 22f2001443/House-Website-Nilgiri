import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import yaml from 'js-yaml';
import { Globe, Linkedin, Users } from 'lucide-react';

import client from '../api/client';
import { compareLeadershipPriority, sortByLeadershipPriority } from '../lib/councilPriority';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Page, PageHeader, Section } from '@/components/site/layout';
import { CardSkeleton, EmptyState } from '@/components/site/bits';

const COUNCIL_ARCHIVE_YEARS = [
    { label: '2025-26', file: 'council-2025-26.yml' },
    { label: '2026-27', file: 'council-2026-27.yml' },
];

/* The newest term file in public/ also feeds the live page (see mergeTerms). */
const LATEST_TERM_FILE = COUNCIL_ARCHIVE_YEARS[COUNCIL_ARCHIVE_YEARS.length - 1];

const flattenYamlCouncilData = (yamlData) => {
    const flattenedData = [];
    Object.keys(yamlData).forEach(category => {
        (yamlData[category] || []).forEach(member => {
            let team = '';
            let subTeam = '';
            if (category === 'niligiri_uhc') {
                team = 'UHC';
            } else if (category === 'operations') {
                team = 'Multimedia/PR/WebOps';
                const pos = (member.position || '').toLowerCase();
                if (pos.includes('pr')) {
                    subTeam = 'PR';
                } else if (pos.includes('webops') || pos.includes('web-ops')) {
                    subTeam = 'WebOps';
                } else {
                    subTeam = 'Multimedia';
                }
            } else if (category === 'regional_coordinators') {
                team = 'RC';
            } else if (category === 'mentors') {
                team = 'Mentors';
            } else if (category === 'community_admins') {
                team = 'Community Admins';
            }

            flattenedData.push({
                ...member,
                team,
                subTeam,
                role: member.position,
                profile_photo_url: member.image
            });
        });
    });
    return flattenedData;
};

// Normalize team names from the API to match the groups below.
const normalizeTeam = (member) => {
    const rawTeam = (member.team || '').trim();
    let team = rawTeam;
    let subTeam = '';

    if (rawTeam === 'Operations' || rawTeam === 'Multimedia' || rawTeam === 'WebOps') {
        team = 'Multimedia/PR/WebOps';
        const pos = (member.position || member.role || '').toLowerCase();
        if (pos.includes('pr')) {
            subTeam = 'PR';
        } else if (pos.includes('webops') || pos.includes('web-ops') || pos.includes('web admin') || pos.includes('web-admin')) {
            subTeam = 'WebOps';
        } else {
            subTeam = 'Multimedia';
        }
    } else if (rawTeam === 'Mentor') {
        team = 'Mentors';
    } else if (rawTeam === 'Community Admin' || rawTeam === 'Commnunity Admin') {
        team = 'Community Admins';
    }

    return { ...member, team, subTeam, role: (member.role || member.position || '').trim() };
};

const getMemberRole = (member) => member.role || member.position;

const loadTermFile = async ({ file }) => {
    const response = await fetch(`/${file}`);
    if (!response.ok) return [];
    return flattenYamlCouncilData(yaml.load(await response.text()) || {});
};

/* The live council is the latest tenure_year in the table (the rule in
   docs/council-history/design.md): once admins save members for the next
   year, the page switches to them. Rows without a year are kept. */
const currentTerm = (members) => {
    const years = members.map((m) => Number(m.tenure_year)).filter((y) => Number.isInteger(y) && y > 2000);
    if (!years.length) return { year: null, members };
    const year = Math.max(...years);
    return { year, members: members.filter((m) => !m.tenure_year || Number(m.tenure_year) === year) };
};

const nameKey = (name = '') => name.trim().toLowerCase().replace(/\s+/g, ' ');
const filled = (member) => Object.fromEntries(Object.entries(member).filter(([, v]) => v !== null && v !== undefined && v !== ''));

/*
 * The live council: the admin table's current term, plus the members listed
 * in the newest public/council-*.yml for that same term (the file can hold
 * people the table doesn't have yet). When both list a person, the table's
 * values win and the file only fills gaps such as `website`. Whichever
 * source has the newer term is shown on its own.
 */
const mergeTerms = (rows, fileTerm) => {
    const table = currentTerm(rows);
    const tableMembers = table.members.map(normalizeTeam);
    if (!fileTerm.members.length || (table.year && table.year > fileTerm.year)) {
        return { year: table.year, members: tableMembers };
    }
    if (!rows.length || (table.year && table.year < fileTerm.year)) {
        return { year: fileTerm.year, members: fileTerm.members };
    }
    const fromFile = new Map(fileTerm.members.map((m) => [nameKey(m.name), m]));
    const members = tableMembers.map((m) => {
        const key = nameKey(m.name);
        const extra = fromFile.get(key);
        fromFile.delete(key);
        return extra ? { ...extra, ...filled(m) } : m;
    });
    return { year: table.year ?? fileTerm.year, members: [...members, ...fromFile.values()] };
};

const termLabel = (year) => `${year}–${String((year + 1) % 100).padStart(2, '0')}`;

/* Only http(s) links are rendered. */
const httpUrl = (value) => (/^https?:\/\//i.test(value || '') ? value.trim() : null);

const memberLinks = (member) =>
    [
        { key: 'linkedin', href: httpUrl(member.linkedin), label: `${member.name} on LinkedIn`, Icon: Linkedin },
        { key: 'website', href: httpUrl(member.website), label: `${member.name}'s website`, Icon: Globe },
    ].filter((link) => link.href);

/* LinkedIn and personal website, as small glass icons. */
const MemberLinks = ({ member }) =>
    memberLinks(member).map((link) => (
        <a
            key={link.key}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
            title={link.label}
            className="glass rim-thin relative grid size-8 shrink-0 place-items-center rounded-full text-link no-underline transition-transform hover:-translate-y-px hover:text-link-hover"
        >
            {React.createElement(link.Icon, { 'aria-hidden': true, size: 14 })}
        </a>
    ));

/* The teams under the UHC, in page order, each with its avatar colour. */
const GROUPS = [
    { team: 'Multimedia/PR/WebOps', title: 'Operations', tone: 'blue' },
    { team: 'RC', title: 'Regional coordinators', tone: 'red' },
    { team: 'Mentors', title: 'Mentors', tone: 'purple' },
    { team: 'Community Admins', title: 'Community admins', tone: 'blue' },
];
const UHC_TONES = ['purple', 'blue', 'red'];
const KNOWN_TEAMS = new Set(['UHC', ...GROUPS.map((g) => g.team)]);

const initials = (name = '') => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    const first = parts[0][0] || '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
};

const sortTeam = (members, team) => {
    if (team !== 'Multimedia/PR/WebOps') return sortByLeadershipPriority(members, getMemberRole);
    const order = { Multimedia: 1, PR: 2, WebOps: 3 };
    return [...members].sort((a, b) => {
        const leadershipDiff = compareLeadershipPriority(a, b, getMemberRole);
        if (leadershipDiff !== 0) return leadershipDiff;
        return (order[a.subTeam] || 4) - (order[b.subTeam] || 4);
    });
};

const MemberAvatar = ({ member, tone, size }) => (
    <Avatar tone={tone} size={size}>
        {member.profile_photo_url ? <AvatarImage src={member.profile_photo_url} alt="" /> : null}
        <AvatarFallback>{initials(member.name)}</AvatarFallback>
    </Avatar>
);

/* UHC: large centred card. */
const LeaderCard = ({ member, tone }) => (
    <Card as="article" radius="lg" padding="default" className="min-w-0 flex-[1_1_240px] items-center py-6 text-center [--panel-fill:rgba(255,255,255,.62)]">
        <MemberAvatar member={member} tone={tone} size="xl" />
        <h3 className="mt-3.5 font-display text-lg font-semibold text-ink">{member.name}</h3>
        <p className="mt-0.5 text-sm text-ink-3">{getMemberRole(member)}</p>
        {member.region || memberLinks(member).length ? (
            <div className="mt-2.5 flex items-center gap-2">
                {member.region ? <Badge size="sm">{member.region}</Badge> : null}
                <MemberLinks member={member} />
            </div>
        ) : null}
    </Card>
);

/* Everyone else: compact row card. */
const MemberCard = ({ member, tone }) => (
    <Card as="article" radius="md" padding="none" className="flex-row items-center gap-3 px-3.5 py-3">
        <MemberAvatar member={member} tone={tone} />
        <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-semibold text-ink">{member.name}</h3>
            <p className="mt-0.5 text-[13px] text-ink-3">
                {[getMemberRole(member), member.region].filter(Boolean).join(' · ')}
            </p>
        </div>
        <MemberLinks member={member} />
    </Card>
);

const CouncilRoster = ({ council }) => {
    const uhc = sortTeam(council.filter((m) => m.team === 'UHC'), 'UHC');
    const others = council.filter((m) => !KNOWN_TEAMS.has(m.team));
    const groups = [
        ...GROUPS.map((g) => ({ ...g, members: sortTeam(council.filter((m) => m.team === g.team), g.team) })),
        { team: 'other', title: 'Council members', tone: 'blue', members: sortByLeadershipPriority(others, getMemberRole) },
    ].filter((g) => g.members.length);

    return (
        <>
            {uhc.length ? (
                <Section className="py-4" aria-labelledby="uhc-h">
                    <h2 id="uhc-h" className="font-display text-2xl font-semibold text-ink">Nilgiri UHC</h2>
                    <div className="mt-4 flex flex-wrap gap-4">
                        {uhc.map((member, i) => (
                            <LeaderCard key={member.id || `${member.name}-${i}`} member={member} tone={UHC_TONES[i % UHC_TONES.length]} />
                        ))}
                    </div>
                </Section>
            ) : null}

            {groups.map((group) => (
                <Section key={group.team} className="pb-2 pt-6" aria-labelledby={`team-${group.team}`}>
                    <div className="flex items-baseline gap-3">
                        <h2 id={`team-${group.team}`} className="font-display text-2xl font-semibold text-ink">{group.title}</h2>
                        <span className="text-[13px] text-ink-4">
                            {group.members.length} {group.members.length === 1 ? 'member' : 'members'}
                        </span>
                    </div>
                    <div className="mt-3.5 grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-3">
                        {group.members.map((member, i) => (
                            <MemberCard key={member.id || `${member.name}-${i}`} member={member} tone={group.tone} />
                        ))}
                    </div>
                </Section>
            ))}
        </>
    );
};

const Council = ({ archive = false }) => {
    const [council, setCouncil] = useState([]);
    const [loading, setLoading] = useState(true);
    const [term, setTerm] = useState(null);
    const [selectedYear, setSelectedYear] = useState(COUNCIL_ARCHIVE_YEARS[0].label);

    useEffect(() => {
        let alive = true;
        const fetchCouncil = async () => {
            setLoading(true);
            try {
                if (archive) {
                    const yearConfig = COUNCIL_ARCHIVE_YEARS.find((y) => y.label === selectedYear);
                    if (!yearConfig) return alive && setCouncil([]);
                    const members = await loadTermFile(yearConfig);
                    if (alive) setCouncil(members);
                    return;
                }

                const [rows, fileMembers] = await Promise.all([
                    client
                        .get('/council?limit=20')
                        .then((response) => (Array.isArray(response.data) ? response.data : response.data?.council || []))
                        .catch((error) => {
                            console.error('Failed to fetch council:', error);
                            return [];
                        }),
                    loadTermFile(LATEST_TERM_FILE).catch(() => []),
                ]);
                const fileYear = Number(LATEST_TERM_FILE.label.slice(0, 4));
                const current = mergeTerms(rows, { year: fileYear, members: fileMembers });
                if (current.members.length) {
                    if (alive) {
                        setTerm(current.year);
                        setCouncil(current.members);
                    }
                    return;
                }

                // Fallback to the static YAML file from Supabase Storage if the API returns nothing.
                const yamlResponse = await fetch('https://nvzrcjadhflrsoieqxyu.supabase.co/storage/v1/object/public/public-data/council-data.yml');
                if (!yamlResponse.ok) return alive && setCouncil([]);
                const yamlData = yaml.load(await yamlResponse.text()) || {};
                if (alive) setCouncil(flattenYamlCouncilData(yamlData));
            } catch (error) {
                console.error('Failed to fetch council:', error);
                if (alive) setCouncil([]);
            } finally {
                if (alive) setLoading(false);
            }
        };
        fetchCouncil();
        return () => {
            alive = false;
        };
    }, [archive, selectedYear]);

    const memberCount = useMemo(() => council.length, [council]);

    return (
        <Page>
            <PageHeader
                eyebrow={archive ? 'Archive' : 'High council'}
                title={archive ? 'Council archive' : 'The Council'}
                lead={
                    archive
                        ? 'Every past council of Nilgiri House, term by term.'
                        : `The people who run Nilgiri House, from leadership to regional coordinators${term ? `, for the ${termLabel(term)} term` : ''}.`
                }
            >
                {archive ? (
                    <>
                        <Tabs value={selectedYear} onValueChange={setSelectedYear} className="block">
                            <TabsList aria-label="Council term">
                                {COUNCIL_ARCHIVE_YEARS.map((year) => (
                                    <TabsTrigger key={year.label} value={year.label}>
                                        {year.label.replace('-', '–')}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>
                        <Button asChild variant="glass">
                            <Link to="/council">Current council</Link>
                        </Button>
                    </>
                ) : (
                    <Button asChild variant="glass">
                        <Link to="/council/archive">Council archive</Link>
                    </Button>
                )}
            </PageHeader>

            <div aria-live="polite" aria-busy={loading}>
                {loading ? (
                    <Section className="py-4">
                        <div className="flex flex-wrap gap-4">
                            {[0, 1, 2].map((i) => <CardSkeleton key={i} className="min-h-[220px] flex-[1_1_240px] rounded-[26px]" />)}
                        </div>
                    </Section>
                ) : memberCount === 0 ? (
                    <Section className="py-4">
                        <EmptyState icon={Users} title="No council listed yet">
                            The council is yet to be decided. Kindly check back later.
                        </EmptyState>
                    </Section>
                ) : (
                    <CouncilRoster council={council} />
                )}
            </div>

            {!archive ? (
                <Section className="pt-8" aria-labelledby="archive-h">
                    <Card radius="lg" padding="none" className="flex-row flex-wrap items-center justify-between gap-4 px-6 py-5 [--panel-fill:rgba(255,255,255,.62)]">
                        <div>
                            <h2 id="archive-h" className="font-display text-xl font-semibold text-ink">Council archive</h2>
                            <p className="mt-1 text-sm text-ink-3">Every past council of Nilgiri House, term by term.</p>
                        </div>
                        <Button asChild variant="purple">
                            <Link to="/council/archive">Open the archive</Link>
                        </Button>
                    </Card>
                </Section>
            ) : null}
        </Page>
    );
};

export default Council;
