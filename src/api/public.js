/*
 * Public data for the house site: fetch + normalise.
 *
 * Same endpoints and fallbacks the old components used; only the shapes are
 * tidied so every page reads one format.
 */
import client from './client';

/* ------------------------------------------------------------------ dates */

/* "2026-12-20" is a calendar date, not an instant: build it in local time so
   it never slides to the previous day west of UTC. */
export function parseDate(value) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

/* "18:30:00" → "6:30 PM"; anything else is shown as entered. */
export function formatTime(value) {
  if (!value) return '';
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value));
  if (!match) return String(value);
  const hours = Number(match[1]);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  return `${hours % 12 || 12}:${match[2]} ${suffix}`;
}

export const dayOfMonth = (date) => (date ? String(date.getDate()).padStart(2, '0') : '--');
export const monthShort = (date) =>
  date ? date.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase() : 'TBA';
export const shortDate = (date) =>
  date ? date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : 'Date TBA';
export const longDate = (date) =>
  date
    ? date.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
    : 'Date to be announced';

const titleCase = (value) =>
  value ? String(value).trim().replace(/^\w/, (c) => c.toUpperCase()) : '';

/* ----------------------------------------------------------------- events */

export function normalizeEvent(raw) {
  const date = parseDate(raw.date);
  const modeKey = (raw.mode || '').toLowerCase().trim() || null;
  return {
    id: raw.id,
    title: raw.title || 'Untitled event',
    description: raw.description || '',
    modeKey, // 'online' | 'offline' | 'hybrid' | null
    mode: titleCase(modeKey),
    category: raw.category || '',
    location: raw.location || '',
    image: raw.img_url || raw.image_url || raw.image || '',
    registrationLink: raw.registration_link || raw.register_link || '',
    date,
    time: formatTime(raw.time),
    rawTime: raw.time || '',
    isPast: date ? date < startOfToday() : Boolean(raw.is_past),
  };
}

/* Every event, upcoming first (soonest first), then past (latest first).
   No limit: the API sorts oldest first, so a limit would drop the newest. */
export async function fetchEvents() {
  const response = await client.get('/events');
  const events = (response.data?.events || []).map(normalizeEvent);
  const upcoming = events
    .filter((e) => !e.isPast)
    .sort((a, b) => (a.date?.getTime() ?? Infinity) - (b.date?.getTime() ?? Infinity));
  const past = events
    .filter((e) => e.isPast)
    .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
  return { upcoming, past };
}

/* Google Calendar "add event" link. Times are Indian Standard Time. */
export function calendarUrl(event) {
  if (!event?.date) return null;
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  let dates;
  const time = /^(\d{1,2}):(\d{2})/.exec(event.rawTime || '');
  if (time) {
    const start = `${ymd(event.date)}T${pad(time[1])}${time[2]}00`;
    const endDate = new Date(event.date);
    endDate.setHours(Number(time[1]) + 1, Number(time[2]));
    const end = `${ymd(endDate)}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;
    dates = `${start}/${end}`;
  } else {
    const next = new Date(event.date);
    next.setDate(next.getDate() + 1);
    dates = `${ymd(event.date)}/${ymd(next)}`;
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates,
    ctz: 'Asia/Kolkata',
    details: [event.description, event.registrationLink].filter(Boolean).join('\n\n'),
    location: event.location || (event.modeKey === 'online' ? 'Online' : ''),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/* ---------------------------------------------------------------- meetups */

export function normalizeMeetup(raw) {
  return {
    id: raw.id,
    title: raw.title || 'Meetup',
    number: Number.isFinite(Number(raw.meetup_number)) && raw.meetup_number !== null ? Number(raw.meetup_number) : null,
    description: raw.description || '',
    location: raw.location || '',
    organiser: raw.organiser || raw.organizer || '',
    date: parseDate(raw.date),
    time: formatTime(raw.time),
    isPast: Boolean(raw.is_past),
    image: raw.poster_url || raw.img_url || '',
    instaLink: raw.insta_link || '',
    registerLink: raw.register_link || '',
  };
}

export async function fetchMeetups() {
  const response = await client.get('/meetups?limit=200&offset=0');
  return (response.data?.meetups || []).map(normalizeMeetup);
}

/* ----------------------------------------------------------- achievements */

export function normalizeAchievement(raw) {
  return {
    id: raw.id,
    title: raw.title || 'Achievement',
    description: raw.description || '',
    studentName: raw.student_name || '',
    category: raw.category || '',
    date: parseDate(raw.date),
    image: raw.image || '',
  };
}

export async function fetchAchievements(limit = 100) {
  const response = await client.get(`/achievements?limit=${limit}`);
  return (response.data?.achievements || []).map(normalizeAchievement);
}

/* ------------------------------------------------------------ communities */

/*
 * The list endpoint returns a community's raw `events` column (event IDs,
 * often as JSON text); only GET /communities/:id resolves them into events.
 * Keep resolved events and drop bare IDs.
 */
function parseCommunityEvents(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((e) => e && typeof e === 'object' && e.title)
    .map((e, i) => ({ id: e.id || i, title: e.title, date: parseDate(e.date), location: e.location || '', image: e.image || '' }));
}

export function normalizeCommunity(c, index = 0) {
  return {
    id: c.id ?? index,
    name: c.name || 'Community',
    description: c.description || '',
    category: (c.category || '').toLowerCase().trim(),
    image: c.image || '',
    lead: c.lead || '',
    joiningForm: c.joining_form || '',
    instagram: c.instagram || '',
    events: parseCommunityEvents(c.events),
  };
}

export async function fetchCommunities() {
  const response = await client.get('/communities?cache=true');
  const list = Array.isArray(response.data) ? response.data : response.data?.communities || [];
  return list.map(normalizeCommunity);
}

/* One community, with the events it hosted. */
export async function fetchCommunity(id) {
  const response = await client.get(`/communities/${encodeURIComponent(id)}`);
  return normalizeCommunity(response.data?.community || response.data);
}

/* ---------------------------------------------------------------- links */

/* Admin "Resources". category is "Section" or "Section > Subsection". */
export async function fetchLinks() {
  const response = await client.get('/links?limit=500');
  return (response.data?.links || []).map((link) => {
    const [section, subsection] = String(link.category || 'Other').split(' > ').map((part) => part.trim());
    return {
      id: link.id,
      title: link.title || link.url,
      url: link.url,
      description: link.description || '',
      section: section || 'Other',
      subsection: subsection || '',
    };
  });
}

/* --------------------------------------------------------------- contacts */

export async function fetchContacts() {
  const response = await client.get('/contacts');
  return (response.data?.contacts || []).map((c) => ({
    id: c.id,
    name: c.name || '',
    role: c.role || 'Other',
    email: c.email || '',
  }));
}

/* ----------------------------------------------------------------- videos */

export function youtubeId(url) {
  const match = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/.exec(url || '');
  return match && match[2].length === 11 ? match[2] : null;
}

async function youtubeTitle(id) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`);
    if (!res.ok) return null;
    return (await res.json()).title || null;
  } catch {
    return null;
  }
}

export async function fetchVideos() {
  const response = await client.get('/links?category=Video');
  const links = (response.data?.links || [])
    .map((link) => ({ link, id: youtubeId(link.url) }))
    .filter((v) => v.id);
  return Promise.all(
    links.map(async ({ link, id }) => ({
      id: link.id,
      videoId: id,
      title: (await youtubeTitle(id)) || link.title || 'Video',
      description: link.description || 'From Nilgiri House',
      thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    }))
  );
}
