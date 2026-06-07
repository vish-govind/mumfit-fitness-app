import React, { useRef } from 'react';
import {
  FaCouch,
  FaWalking,
  FaRunning,
  FaDumbbell,
  FaTrophy,
  FaChevronLeft,
  FaChevronRight,
} from 'react-icons/fa';
import './activityLevelSelector.css';

const activityLevels = [
  {
    key: 'SEDENTARY',
    title: 'SEDENTARY',
    days: '0–1 days/week',
    subtitle: 'Mostly resting — little to no movement 🛋️',
    icon: <FaCouch />,
    color: '#686467',
  },
  {
    key: 'LIGHTLY_ACTIVE',
    title: 'LIGHTLY ACTIVE',
    days: '1–3 days/week',
    subtitle: 'Light walks or movement during the week 🌸',
    icon: <FaWalking />,
    color: '#1b9746',
  },
  {
    key: 'MODERATELY_ACTIVE',
    title: 'MODERATELY ACTIVE',
    days: '3–5 days/week',
    subtitle: 'Regular workouts or active lifestyle ✨',
    icon: <FaRunning />,
    color: '#8f40ef',
  },
  {
    key: 'VERY_ACTIVE',
    title: 'VERY ACTIVE',
    days: '6–7 days/week',
    subtitle: 'Frequent intense workouts or training 💪',
    icon: <FaDumbbell />,
    color: '#ea7a12',
  },
  {
    key: 'SUPER_ACTIVE',
    title: 'SUPER ACTIVE',
    days: '2x daily / athlete',
    subtitle: 'Always moving — athlete level energy 🔥',
    icon: <FaTrophy />,
    color: '#9cc50b',
  },
];

const ActivityLevelSelector = ({
  selectedActivity,
  onSelectActivity,
}) => {

  const sliderRef = useRef(null);

  const scrollLeft = () => {
    sliderRef.current.scrollBy({
      left: -160,
      behavior: 'smooth',
    });
  };

  const scrollRight = () => {
    sliderRef.current.scrollBy({
      left: 160,
      behavior: 'smooth',
    });
  };

  const handleActivityClick = (activity) => {

    if (activity === selectedActivity) {
      return;
    }

    onSelectActivity(activity);
  };

  const selectedLevel = activityLevels.find(
    (level) => level.key === selectedActivity
  );

  return (
    <div className="activity-section">

      {/* Header */}

      <div className="activity-header">

        <div className="activity-main-icon">
          <FaDumbbell />
        </div>

        <div className="activity-title-group">

          <h3>Activity Level</h3>

          <p>
            Each activity level has a multiplier used
            to calculate calorie and water needs.
          </p>

        </div>

      </div>

      {/* Slider */}

      <div className="activity-slider-wrapper">

        <button
          className="slider-arrow"
          onClick={scrollLeft}
        >
          <FaChevronLeft />
        </button>

        <div
          className="activity-slider"
          ref={sliderRef}
        >

          {activityLevels.map((activity) => (

            <button
              key={activity.key}
              className={`activity-card ${selectedActivity === activity.key
                ? 'selected'
                : ''
                }`}
              onClick={() =>
                handleActivityClick(activity.key)
              }
            >

              <div
                className="activity-card-icon"
                style={{
                  color: activity.color,
                }}
              >
                {activity.icon}
              </div>

              <h4>{activity.title}</h4>

            </button>

          ))}

        </div>

        <button
          className="slider-arrow"
          onClick={scrollRight}
        >
          <FaChevronRight />
        </button>

      </div>

      {/* Summary */}

      {selectedLevel && (

        <div className="activity-summary">

          <div
            className="summary-icon"
            style={{
              color: selectedLevel.color,
            }}
          >
            {selectedLevel.icon}
          </div>

          <div className="summary-content">

            <h4>{selectedLevel.title}</h4>

            <p>
              {selectedLevel.subtitle}
            </p>

          </div>

          <div className="summary-days">

            <strong
              style={{
                color: selectedLevel.color,
              }}
            >
              {selectedLevel.days}
            </strong>

          </div>

        </div>

      )}

    </div>
  );
};

export default ActivityLevelSelector;