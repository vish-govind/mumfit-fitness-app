import React from 'react';
import {
    FaWalking,
    FaRunning,
    FaDumbbell,
    FaCouch,
    FaTrophy
} from 'react-icons/fa';
import { IoChevronDown } from "react-icons/io5";
import './activityLevelSelector.css';

const activityOptions = {

    SEDENTARY: {
        label: 'Sedentary',
        icon: <FaCouch />
    },

    LIGHTLY_ACTIVE: {
        label: 'Lightly Active',
        icon: <FaWalking />
    },

    MODERATELY_ACTIVE: {
        label: 'Moderately Active',
        icon: <FaRunning />
    },

    VERY_ACTIVE: {
        label: 'Very Active',
        icon: <FaDumbbell />
    },

    EXTRA_ACTIVE: {
        label: 'Extra Active',
        icon: <FaTrophy />
    }
};

function ActivityLevelSelector({
    activityLevel,
    setActivityLevel
}) {

    const handleChange = () => {

        const levels = Object.keys(activityOptions);

        const currentIndex =
            levels.indexOf(activityLevel);

        const nextIndex =
            (currentIndex + 1) % levels.length;

        setActivityLevel(levels[nextIndex]);
    };

    return (

        <div className="activity-section">

            {/* LEFT SIDE */}
            <div>

                <h3 className="activity-title">
                    Activity Level
                </h3>

                <p className="activity-subtitle">
                    Based on your daily movement
                </p>

            </div>

            {/* SELECTOR */}
            <div
                className="activity-selector"
                onClick={handleChange}
            >

                <div className="selector-left">

                    <span className="selector-icon">
                        {
                            activityOptions[
                                activityLevel
                            ].icon
                        }
                    </span>

                    <span className="selector-text">
                        {
                            activityOptions[
                                activityLevel
                            ].label
                        }
                    </span>

                </div>

                <IoChevronDown className="dropdown-icon" />

            </div>

        </div>
    );
}

export default ActivityLevelSelector;