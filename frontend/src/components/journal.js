import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Sparkles } from 'lucide-react';
import TodayFlow from './brightspots/TodayFlow';
import PositivityTrail from './brightspots/PositivityTrail';
import HardMomentButton from './brightspots/HardMomentModal';
import './journal.css';

const TABS = { TODAY: 'today', TRAIL: 'trail' };

const Journal = ({ currentUser }) => {
    const [tab, setTab] = useState(TABS.TODAY);

    return (
        <div className="bright-spots">
            <header className="bs-header">
                <span className="bs-header__icon" aria-hidden="true">
                    <Sparkles size={22} />
                </span>
                <div>
                    <h1 className="bs-header__title">Bright Spots</h1>
                    <p className="bs-header__subtitle">Collect the good moments</p>
                </div>
            </header>

            <main className="bs-container">
                <div className="bs-tabs" role="tablist" aria-label="Journal views">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === TABS.TODAY}
                        className={`bs-tab ${tab === TABS.TODAY ? 'is-active' : ''}`}
                        onClick={() => setTab(TABS.TODAY)}
                    >
                        Today
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === TABS.TRAIL}
                        className={`bs-tab ${tab === TABS.TRAIL ? 'is-active' : ''}`}
                        onClick={() => setTab(TABS.TRAIL)}
                    >
                        Positivity Trail
                    </button>
                </div>

                {tab === TABS.TODAY ? (
                    <TodayFlow currentUser={currentUser} onViewTrail={() => setTab(TABS.TRAIL)} />
                ) : (
                    <PositivityTrail />
                )}
            </main>

            <HardMomentButton />
        </div>
    );
};

Journal.propTypes = {
    currentUser: PropTypes.string,
};

export default Journal;
