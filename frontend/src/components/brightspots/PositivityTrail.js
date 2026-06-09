import React, { useEffect, useMemo, useState } from 'react';
import moment from 'moment';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
    Moon, Sparkles, Calendar, Flame, TrendingUp, ChevronLeft, ChevronRight,
} from 'lucide-react';
import {
    VIBES, getMoodData, getJournalInsights, getMoodTrend, getMoodSleepSeries,
} from '../../data/journalData';

const PINK = '#F54996';
const LAVENDER = '#9575CD';
const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function moodBucket(mood) {
    if (mood == null) return 'none';
    if (mood <= 3) return 'okay';
    return 'glowing';
}

// The mood line speaks in feelings, not decimals: each value maps to a word,
// an emoji and a colour band so a glance reads as a felt state, not a "3.3".
const MOOD_WORDS = { 1: 'Struggling', 2: 'Low', 3: 'Okay', 4: 'Good', 5: 'Glowing' };
const MOOD_EMOJI = { 1: '💙', 2: '🌧️', 3: '🌤️', 4: '☀️', 5: '✨' };

function moodColor(value) {
    const v = Math.round(value);
    if (v <= 2) return '#9aa7d6'; // calmer lilac-blue for harder weeks
    if (v === 3) return '#f3a6cd'; // blush for okay
    return PINK; // bright for good / glowing
}

// Real sleep/mood relationship, computed from the user's own entries: average
// mood on 5+ hour nights vs. shorter nights. Returns null when there is not
// enough sleep data to say anything honest.
function sleepMoodInsight(moodData) {
    const withSleep = Object.values(moodData).filter((d) => d.sleep != null);
    const rested = withSleep.filter((d) => d.sleep >= 5);
    const tired = withSleep.filter((d) => d.sleep < 5);
    if (rested.length < 2 || tired.length < 2) return null;
    const avg = (arr) => arr.reduce((sum, d) => sum + d.mood, 0) / arr.length;
    const restedAvg = avg(rested);
    const tiredAvg = avg(tired);
    if (tiredAvg <= 0 || restedAvg <= tiredAvg) return null;
    return Math.round(((restedAvg - tiredAvg) / tiredAvg) * 100);
}

function MoodTrendTooltip({ active, payload, label }) {
    if (!active || !payload || !payload.length || payload[0].value == null) return null;
    const v = Math.round(payload[0].value);
    return (
        <div className="bs-chart-tip">
            <span className="bs-chart-tip__label">{label}</span>
            <span className="bs-chart-tip__mood">{MOOD_EMOJI[v]} Mostly {MOOD_WORDS[v]}</span>
        </div>
    );
}

function renderMoodDot(props) {
    const { cx, cy, value, index } = props;
    if (cx == null || cy == null || value == null) return null;
    return <circle key={index} cx={cx} cy={cy} r={5} fill={moodColor(value)} stroke="#fff" strokeWidth={2} />;
}

// Lead with direction (what users actually care about), in plain language.
function trendCaption(trend) {
    const withData = trend.filter((p) => p.avgMood > 0);
    if (withData.length < 2) return 'Moods rise and fall. Look how far you have come.';
    const diff = withData[withData.length - 1].avgMood - withData[withData.length - 2].avgMood;
    if (diff >= 0.3) return 'Brighter than last week — look how far you have come.';
    if (diff <= -0.3) return 'A gentler week. Be extra kind to yourself.';
    return 'A steady stretch — that is its own kind of strength.';
}

const PositivityTrail = () => {
    const [view, setView] = useState('week');
    const [offset, setOffset] = useState(0);
    const [selected, setSelected] = useState(null);

    const [moodData, setMoodData] = useState({});
    const [insights, setInsights] = useState(null);
    const [trend, setTrend] = useState([]);
    const [series, setSeries] = useState([]);
    const [status, setStatus] = useState('loading'); // loading | ready | error

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const [md, ins, tr, sr] = await Promise.all([
                    getMoodData(),
                    getJournalInsights(),
                    getMoodTrend(4),
                    getMoodSleepSeries(14),
                ]);
                if (!active) return;
                setMoodData(md);
                setInsights(ins);
                setTrend(tr);
                setSeries(sr);
                setStatus('ready');
            } catch (err) {
                if (active) setStatus('error');
            }
        })();
        return () => { active = false; };
    }, []);

    const { cells, label } = useMemo(() => {
        if (view === 'week') {
            const start = moment().startOf('isoWeek').add(offset, 'weeks');
            const days = Array.from({ length: 7 }, (_, i) => moment(start).add(i, 'days'));
            return {
                cells: days,
                label: `${start.format('D MMM')} – ${moment(start).add(6, 'days').format('D MMM')}`,
            };
        }
        const start = moment().add(offset, 'months').startOf('month');
        const pad = start.isoWeekday() - 1;
        const days = Array.from({ length: start.daysInMonth() }, (_, i) => moment(start).date(i + 1));
        return {
            cells: [...Array(pad).fill(null), ...days],
            label: start.format('MMMM YYYY'),
        };
    }, [view, offset]);

    const setMode = (mode) => { setView(mode); setOffset(0); setSelected(null); };

    const selectedEntry = selected ? moodData[selected] : null;
    const insightPct = useMemo(() => sleepMoodInsight(moodData), [moodData]);
    const hasEntries = Object.keys(moodData).length > 0;

    if (status === 'loading') {
        return (
            <div className="bs-trail">
                <div className="bs-trail-empty">
                    <span className="bs-trail-empty__emoji" aria-hidden="true">🌸</span>
                    <p className="bs-trail-empty__title">Gathering your bright spots…</p>
                </div>
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className="bs-trail">
                <div className="bs-trail-empty">
                    <span className="bs-trail-empty__emoji" aria-hidden="true">🌧️</span>
                    <p className="bs-trail-empty__title">We could not load your trail just now.</p>
                    <p className="bs-trail-empty__sub">Please check you are signed in and try again.</p>
                </div>
            </div>
        );
    }

    if (!hasEntries) {
        return (
            <div className="bs-trail">
                <div className="bs-trail-empty">
                    <span className="bs-trail-empty__emoji" aria-hidden="true">🌱</span>
                    <p className="bs-trail-empty__title">Your trail starts here</p>
                    <p className="bs-trail-empty__sub">
                        Capture your first bright spot in the Today tab — your moods, streaks and
                        patterns will grow here as you reflect.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="bs-trail">
            <div className="bs-toggle" role="tablist" aria-label="Calendar range">
                <button type="button" className={`bs-toggle__btn ${view === 'week' ? 'is-active' : ''}`} onClick={() => setMode('week')}>
                    Week
                </button>
                <button type="button" className={`bs-toggle__btn ${view === 'month' ? 'is-active' : ''}`} onClick={() => setMode('month')}>
                    Month
                </button>
            </div>

            <div className="bs-trail-nav">
                <button type="button" className="bs-icon-btn" aria-label="Previous" onClick={() => { setOffset(offset - 1); setSelected(null); }}>
                    <ChevronLeft size={20} />
                </button>
                <span className="bs-trail-nav__label">{label}</span>
                <button
                    type="button"
                    className="bs-icon-btn"
                    aria-label="Next"
                    disabled={offset >= 0}
                    onClick={() => { if (offset < 0) { setOffset(offset + 1); setSelected(null); } }}
                >
                    <ChevronRight size={20} />
                </button>
            </div>

            <div className="bs-heatmap-card">
                <div className="bs-heat-grid">
                    {WEEKDAYS.map((d, i) => <div key={`h-${i}`} className="bs-heat-head">{d}</div>)}
                </div>
                <div className="bs-heat-grid bs-heat-grid--days">
                    {cells.map((day, i) => {
                        if (!day) return <div key={`pad-${i}`} />;
                        const key = day.format('YYYY-MM-DD');
                        const entry = moodData[key];
                        const bucket = moodBucket(entry?.mood);
                        return (
                            <button
                                key={key}
                                type="button"
                                className={`bs-heat-cell bs-heat-cell--${bucket} ${selected === key ? 'is-selected' : ''}`}
                                title={key}
                                onClick={() => setSelected(selected === key ? null : key)}
                            >
                                {day.date()}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="bs-legend">
                <span><i className="bs-legend__dot bs-legend__dot--none" /> No entry</span>
                <span><i className="bs-legend__dot bs-legend__dot--okay" /> Okay</span>
                <span><i className="bs-legend__dot bs-legend__dot--glowing" /> Glowing</span>
            </div>

            {selectedEntry && (
                <div className="bs-day-detail">
                    <span className="bs-day-detail__emoji" aria-hidden="true">
                        {(VIBES.find((v) => v.value === selectedEntry.mood) || VIBES[2]).emoji}
                    </span>
                    <div>
                        <p className="bs-day-detail__date">{moment(selected).format('dddd, D MMM')}</p>
                        <p className="bs-day-detail__meta">
                            <Moon size={13} /> {selectedEntry.sleep != null ? `${selectedEntry.sleep}h sleep` : 'No sleep data'}
                        </p>
                    </div>
                </div>
            )}

            {insightPct != null && (
                <div className="bs-insight-banner">
                    <span className="bs-insight-banner__icon" aria-hidden="true"><Moon size={18} /></span>
                    <div>
                        <p className="bs-insight-banner__title">Sleep + Mood Insight</p>
                        <p className="bs-insight-banner__body">
                            When you slept 5+ hours, your mood was {insightPct}% higher on average. Rest matters.
                        </p>
                    </div>
                </div>
            )}

            <div className="bs-wins">
                <div className="bs-win">
                    <Sparkles className="bs-win__icon" size={18} />
                    <span className="bs-win__num">{insights?.totalBrightSpots ?? 0}</span>
                    <span className="bs-win__label">Bright spots</span>
                </div>
                <div className="bs-win">
                    <Calendar className="bs-win__icon" size={18} />
                    <span className="bs-win__num">{insights?.weeksReflected ?? 0}</span>
                    <span className="bs-win__label">Weeks reflected</span>
                </div>
                <div className="bs-win">
                    <Flame className="bs-win__icon" size={18} />
                    <span className="bs-win__num">{insights?.reflectionStreak ?? 0}</span>
                    <span className="bs-win__label">Week streak</span>
                </div>
            </div>

            {insights?.topEnergySource && insights.topEnergySource !== '—' && (
                <div className="bs-energy-card">
                    <span className="bs-energy-card__icon" aria-hidden="true">🌿</span>
                    <div>
                        <p className="bs-energy-card__label">What gives you energy most</p>
                        <p className="bs-energy-card__value">{insights.topEnergySource}</p>
                    </div>
                </div>
            )}

            <div className="bs-chart-card">
                <h3 className="bs-chart-card__title"><TrendingUp size={16} /> Your mood, week by week</h3>
                <ResponsiveContainer width="100%" height={190}>
                    <LineChart
                        data={trend.map((p) => ({ ...p, avgMood: p.avgMood > 0 ? p.avgMood : null }))}
                        margin={{ top: 10, right: 14, bottom: 4, left: -6 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1E4EC" vertical={false} />
                        <XAxis dataKey="label" interval={0} tick={{ fontSize: 11, fill: '#9A8A92' }} axisLine={false} tickLine={false} />
                        <YAxis
                            domain={[1, 5]}
                            ticks={[1, 2, 3, 4, 5]}
                            tickFormatter={(v) => MOOD_EMOJI[v] || ''}
                            tick={{ fontSize: 15 }}
                            axisLine={false}
                            tickLine={false}
                            width={34}
                        />
                        <Tooltip content={<MoodTrendTooltip />} cursor={{ stroke: '#F1E4EC' }} />
                        <Line
                            type="monotone"
                            dataKey="avgMood"
                            name="Mood"
                            stroke={PINK}
                            strokeWidth={2.5}
                            connectNulls
                            dot={renderMoodDot}
                            activeDot={{ r: 7, fill: PINK, stroke: '#fff', strokeWidth: 2 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
                <p className="bs-chart-card__caption">{trendCaption(trend)}</p>
            </div>

            <div className="bs-chart-card">
                <h3 className="bs-chart-card__title"><Moon size={16} /> Sleep and mood, side by side</h3>
                <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={series} margin={{ top: 8, right: 12, bottom: 4, left: -20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1E4EC" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9A8A92' }} axisLine={false} tickLine={false} interval={1} />
                        <YAxis domain={[0, 8]} ticks={[0, 2, 4, 6, 8]} tick={{ fontSize: 11, fill: '#9A8A92' }} axisLine={false} tickLine={false} width={28} />
                        <Tooltip />
                        <Legend iconType="plainline" wrapperStyle={{ fontSize: 12 }} />
                        <Line type="monotone" dataKey="mood" name="Mood" stroke={PINK} strokeWidth={2.5} dot={false} />
                        <Line type="monotone" dataKey="sleep" name="Sleep (hrs)" stroke={LAVENDER} strokeWidth={2.5} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
                <p className="bs-chart-card__caption">When sleep climbs, mood often follows. Rest is recovery.</p>
            </div>
        </div>
    );
};

export default PositivityTrail;
