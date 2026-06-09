import React, { useEffect, useState } from 'react';
import { Phone, Wind, X } from 'lucide-react';

const BREATHING_MESSAGE = 'Breathe in for 4… hold for 4… out for 6. Repeat 3 times.';

const HardMomentButton = () => {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <>
            <button type="button" className="bs-hard-btn" onClick={() => setOpen(true)}>
                Having a hard moment?
            </button>

            {open && (
                <div
                    className="bs-modal-overlay"
                    role="presentation"
                    onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
                >
                    <div className="bs-modal" role="dialog" aria-modal="true" aria-labelledby="bs-modal-title">
                        <button type="button" className="bs-modal__close" aria-label="Close" onClick={() => setOpen(false)}>
                            <X size={20} />
                        </button>
                        <h2 id="bs-modal-title" className="bs-modal__title">You are not alone</h2>
                        <p className="bs-modal__sub">It is okay to not be okay. Support is here.</p>

                        <a className="bs-support bs-support--call" href="tel:116123">
                            <span className="bs-support__icon" aria-hidden="true"><Phone size={20} /></span>
                            <span>
                                <span className="bs-support__title">Samaritans</span>
                                <span className="bs-support__meta">Call 116 123 &ndash; free, 24/7</span>
                            </span>
                        </a>

                        <button
                            type="button"
                            className="bs-support bs-support--breathe"
                            onClick={() => window.alert(BREATHING_MESSAGE)}
                        >
                            <span className="bs-support__icon bs-support__icon--breathe" aria-hidden="true"><Wind size={20} /></span>
                            <span>
                                <span className="bs-support__title">Try a breathing exercise</span>
                                <span className="bs-support__meta">2 minutes to feel calmer</span>
                            </span>
                        </button>

                        <p className="bs-modal__foot">These feelings are temporary. You are doing better than you think.</p>
                    </div>
                </div>
            )}
        </>
    );
};

export default HardMomentButton;
