// Bright Spots journal data layer.
//
// All journal data flows through this module. Every function below talks to the
// Java journal-service (port 8082) over the shared-JWT contract; the axios
// client (`journalApi`) attaches the Bearer token from localStorage, exactly
// like the main API. Responses map 1:1 to the UI shapes.
//
//   getEntries(from, to)        -> GET  /api/journal/entries?from=&to=
//   getMoodSleepSeries(days)    -> GET  /api/journal/series?days=
//   getMoodTrend(weeks)         -> GET  /api/journal/trend?weeks=
//   getJournalInsights()        -> GET  /api/journal/insights
//   getSmartEcho(vibe)          -> GET  /api/journal/echo?vibe=
//   saveEntry(entry)            -> POST /api/journal/entries
//   getSleep()                  -> derived from today's entry (sleep is ingested
//                                  by the Apple Watch companion via POST /sleep)

import moment from 'moment';
import { journalApi } from '../api';

// ---- Static config shared with the UI ------------------------------------

export const VIBES = [
    { value: 1, emoji: '💙', label: 'Struggling' },
    { value: 2, emoji: '🌧️', label: 'Low' },
    { value: 3, emoji: '🌤️', label: 'Okay' },
    { value: 4, emoji: '☀️', label: 'Good' },
    { value: 5, emoji: '✨', label: 'Glowing' },
];

export const PROMPTS = [
    { key: 'smile', icon: 'Sparkles', question: 'What made you smile?', placeholder: 'A tiny moment, a giggle, a quiet win...' },
    { key: 'proud', icon: 'Heart', question: 'What are you proud of?', placeholder: 'No achievement is too small...' },
    { key: 'energy', icon: 'Sun', question: 'What gave you energy?', placeholder: 'Rest, movement, connection...' },
];

const fmt = (d) => moment(d).format('YYYY-MM-DD');

// ---- Public API (live) ----------------------------------------------------

export async function getEntries(from, to) {
    const { data } = await journalApi.get('/api/journal/entries', { params: { from, to } });
    return data;
}

// The heatmap wants a { 'YYYY-MM-DD': { mood, sleep } } map. We derive it from
// the entry list over a wide window so week/month navigation has data to show.
export async function getMoodData(daysBack = 365) {
    const to = fmt(moment());
    const from = fmt(moment().subtract(daysBack - 1, 'days'));
    const entries = await getEntries(from, to);
    const map = {};
    entries.forEach((e) => {
        map[e.date] = { mood: e.vibeLevel, sleep: e.sleepHours ?? null };
    });
    return map;
}

// Today's sleep summary. Sleep is pushed by the watch companion app, so it may
// not exist yet — returns null when there's no synced sleep for today.
export async function getSleep() {
    const today = fmt(moment());
    const entries = await getEntries(today, today);
    const entry = entries[0];
    if (!entry || entry.sleepHours == null) return null;
    return { hoursSlept: entry.sleepHours, sleepBlocks: entry.sleepBlocks ?? null };
}

// vibe <= 2 -> brightest past entry; otherwise the most recent. Returns null
// when the user has no entries to echo back yet.
export async function getSmartEcho(vibe) {
    const v = vibe == null ? 3 : vibe;
    const { data } = await journalApi.get('/api/journal/echo', { params: { vibe: v } });
    return data || null; // service returns an empty body when there's nothing to echo
}

export async function getJournalInsights() {
    const { data } = await journalApi.get('/api/journal/insights');
    return data;
}

export async function getMoodTrend(weeks = 4) {
    const { data } = await journalApi.get('/api/journal/trend', { params: { weeks } });
    return data;
}

export async function getMoodSleepSeries(days = 14) {
    const { data } = await journalApi.get('/api/journal/series', { params: { days } });
    return data;
}

export function getSleepMessage(hours) {
    if (hours < 4) return 'Tough night. Be extra gentle with yourself today.';
    if (hours < 6) return 'Broken sleep is normal. Your feelings are valid.';
    return 'You got some rest. That helps everything.';
}

export async function saveEntry(entry) {
    const { data } = await journalApi.post('/api/journal/entries', entry);
    return data;
}
