import React from 'react';
import { LuSparkles, LuSmile, LuMeh, LuHeart } from 'react-icons/lu';
import './MoodSelector.css';

/*
 * Central { moodId → component } map (FE-5 acceptance criterion).
 * `id` matches the backend mood enum
 * (activity-tracking/models/exercise.model.js):
 *   ['energized', 'good', 'tired', 'pushing']
 */
export const MOODS = [
  { id: 'energized', label: 'Energized', Icon: LuSparkles },
  { id: 'good', label: 'Good', Icon: LuSmile },
  { id: 'tired', label: 'Tired but did it', Icon: LuMeh },
  { id: 'pushing', label: 'Pushing through', Icon: LuHeart },
];

const MoodSelector = ({ value, onChange }) => {
  return (
    <div className="mood-selector">
      <span className="mood-selector__heading">How did it feel?</span>
      <div
        className="mood-selector__row"
        role="radiogroup"
        aria-label="How did it feel?"
      >
        {MOODS.map(({ id, label, Icon }) => {
          const selected = value === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`mood-card${selected ? ' mood-card--selected' : ''}`}
              onClick={() => onChange(selected ? null : id)}
            >
              <Icon className="mood-card__icon" aria-hidden="true" />
              <span className="mood-card__label">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MoodSelector;
