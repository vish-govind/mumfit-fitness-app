import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import {
    Quote, Moon, Sparkles, Heart, Sun, Check, ArrowRight,
} from 'lucide-react';
import {
    VIBES, PROMPTS, getSleep, getSmartEcho, getSleepMessage, saveEntry,
} from '../../data/journalData';

const STEP_ICONS = { Sparkles, Heart, Sun };

const EMPTY_BRIGHT = { smile: '', proud: '', energy: '' };

// Match the design's wording ("1 week ago", "3 weeks ago") rather than moment's
// day-based default ("8 days ago").
function relativeLabel(date) {
    const days = moment().startOf('day').diff(moment(date).startOf('day'), 'days');
    if (days >= 7) {
        const weeks = Math.round(days / 7);
        return `${weeks} week${weeks === 1 ? '' : 's'} ago`;
    }
    return moment(date).fromNow();
}

const TodayFlow = ({ onViewTrail }) => {
    const [step, setStep] = useState(0);
    const [vibe, setVibe] = useState(null);
    const [bright, setBright] = useState(EMPTY_BRIGHT);
    const [drainer, setDrainer] = useState('');
    const [showDrainer, setShowDrainer] = useState(false);
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState(false);

    // Today's sleep (null until the watch companion syncs it) and the "smart
    // echo" memory, both loaded from the journal-service.
    const [sleep, setSleep] = useState(null);
    const [echo, setEcho] = useState(null);
    const isLowVibe = vibe != null && vibe <= 2;

    useEffect(() => {
        let active = true;
        getSleep().then((s) => { if (active) setSleep(s); }).catch(() => {});
        return () => { active = false; };
    }, []);

    useEffect(() => {
        let active = true;
        getSmartEcho(vibe)
            .then((e) => { if (active) setEcho(e); })
            .catch(() => { if (active) setEcho(null); });
        return () => { active = false; };
    }, [vibe]);

    const updateBright = (key, value) => setBright((b) => ({ ...b, [key]: value }));

    const handleSave = async () => {
        setSaving(true);
        setSaveError(false);
        try {
            await saveEntry({
                date: moment().format('YYYY-MM-DD'),
                vibeLevel: vibe,
                sleepHours: sleep?.hoursSlept ?? null,
                sleepBlocks: sleep?.sleepBlocks ?? null,
                brightSpots: bright,
                drainer,
                coped: '',
            });
            setSaved(true);
        } catch (err) {
            setSaveError(true);
        } finally {
            setSaving(false);
        }
    };

    // ---- Success state -----------------------------------------------------
    if (saved) {
        return (
            <div className="bs-step bs-success">
                <span className="bs-success__check" aria-hidden="true"><Check size={36} /></span>
                <h2 className="bs-step__title">Bright spots captured</h2>
                <p className="bs-step__sub">You took time to notice the good. That matters more than you know.</p>
                <button type="button" className="bs-btn bs-btn--primary bs-btn--inline" onClick={onViewTrail}>
                    View your positivity trail
                </button>
            </div>
        );
    }

    // ---- Step 0: context + vibe check -------------------------------------
    if (step === 0) {
        return (
            <div className="bs-step">
                {echo && (
                    <div className="bs-echo">
                        {isLowVibe && <p className="bs-echo__lead">A brighter moment you captured before:</p>}
                        <div className="bs-echo__body">
                            <Quote className="bs-echo__mark" size={20} aria-hidden="true" />
                            <div>
                                <blockquote className="bs-echo__quote">
                                    &ldquo;{echo.brightSpots.smile || echo.brightSpots.proud}&rdquo;
                                </blockquote>
                                <cite className="bs-echo__cite">You, {relativeLabel(echo.date)}</cite>
                            </div>
                        </div>
                    </div>
                )}

                {sleep && (
                    <div className="bs-sleep">
                        <span className="bs-sleep__icon" aria-hidden="true"><Moon size={20} /></span>
                        <div>
                            <p className="bs-sleep__hours">
                                {sleep.hoursSlept}h sleep
                                {sleep.sleepBlocks != null && <span className="bs-muted"> in {sleep.sleepBlocks} blocks</span>}
                            </p>
                            <p className="bs-sleep__msg">{getSleepMessage(sleep.hoursSlept)}</p>
                        </div>
                    </div>
                )}

                <div className="bs-vibe-block">
                    <h2 className="bs-step__title">How are you feeling?</h2>
                    <p className="bs-step__sub">One tap, no judgment</p>

                    <div className="bs-vibes">
                        {VIBES.map((v) => (
                            <button
                                key={v.value}
                                type="button"
                                className={`bs-vibe ${vibe === v.value ? 'is-selected' : ''}`}
                                aria-label={v.label}
                                aria-pressed={vibe === v.value}
                                onClick={() => setVibe(v.value)}
                            >
                                <span aria-hidden="true">{v.emoji}</span>
                            </button>
                        ))}
                    </div>

                    {vibe != null && (
                        <p className="bs-vibe__label">{VIBES.find((v) => v.value === vibe).label}</p>
                    )}

                    <button
                        type="button"
                        className="bs-btn bs-btn--primary"
                        disabled={vibe == null}
                        onClick={() => setStep(1)}
                    >
                        Continue <ArrowRight size={18} />
                    </button>
                </div>
            </div>
        );
    }

    // ---- Steps 1-3: bright-spot prompts -----------------------------------
    if (step >= 1 && step <= 3) {
        const prompt = PROMPTS[step - 1];
        const Icon = STEP_ICONS[prompt.icon];
        const hasText = Boolean(bright[prompt.key].trim());
        return (
            <div className="bs-step bs-step--center">
                <span className="bs-step__icon" aria-hidden="true"><Icon size={24} /></span>
                <h2 className="bs-step__title">{prompt.question}</h2>
                <textarea
                    className="bs-textarea"
                    placeholder={prompt.placeholder}
                    value={bright[prompt.key]}
                    onChange={(e) => updateBright(prompt.key, e.target.value)}
                />
                <div className="bs-row">
                    <button type="button" className="bs-btn bs-btn--ghost" onClick={() => setStep(step - 1)}>
                        Back
                    </button>
                    <button type="button" className="bs-btn bs-btn--primary" onClick={() => setStep(step + 1)}>
                        {hasText ? 'Next' : 'Skip'} <ArrowRight size={18} />
                    </button>
                </div>
                <p className="bs-step__hint">It is okay to skip &ndash; some days are like that</p>
                <div className="bs-dots">
                    {[1, 2, 3].map((i) => (
                        <span key={i} className={`bs-dot ${i === step ? 'is-active' : ''}`} />
                    ))}
                </div>
            </div>
        );
    }

    // ---- Step 4: review + optional drainer --------------------------------
    const items = [
        { icon: '✨', text: bright.smile },
        { icon: '💗', text: bright.proud },
        { icon: '☀️', text: bright.energy },
    ].filter((i) => i.text.trim());

    return (
        <div className="bs-step bs-step--center">
            <h2 className="bs-step__title">Your bright spots</h2>
            <p className="bs-step__sub">Review and save</p>

            <div className="bs-review">
                {items.length ? (
                    items.map((i) => (
                        <p key={i.icon} className="bs-review__item"><span aria-hidden="true">{i.icon}</span> {i.text}</p>
                    ))
                ) : (
                    <p className="bs-review__empty">No bright spots added yet &ndash; and that is okay</p>
                )}
            </div>

            {showDrainer ? (
                <textarea
                    className="bs-textarea"
                    placeholder="What was weighing on you? (optional)"
                    value={drainer}
                    onChange={(e) => setDrainer(e.target.value)}
                />
            ) : (
                <button type="button" className="bs-drainer-toggle" onClick={() => setShowDrainer(true)}>
                    + Something weighing on you? (optional)
                </button>
            )}

            <div className="bs-row">
                <button type="button" className="bs-btn bs-btn--ghost" onClick={() => setStep(3)}>
                    Back
                </button>
                <button type="button" className="bs-btn bs-btn--primary" onClick={handleSave} disabled={saving}>
                    <Check size={18} /> {saving ? 'Saving…' : 'Save'}
                </button>
            </div>
            {saveError && (
                <p className="bs-step__hint bs-step__hint--error">Could not save just now &ndash; please try again.</p>
            )}
            <p className="bs-step__hint">Even one bright spot matters</p>
        </div>
    );
};

TodayFlow.propTypes = {
    onViewTrail: PropTypes.func.isRequired,
};

export default TodayFlow;
