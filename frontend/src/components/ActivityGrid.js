import React from 'react';
import { ACTIVITIES } from './activities';
import './ActivityGrid.css';

const ActivityGrid = ({
  selectedId,
  onSelect,
  otherActivity = '',
  onOtherActivityChange,
}) => {
  const showOtherInput = selectedId === 'other';

  return (
    <div className="activity-grid-wrap">
      <div className="activity-grid" role="radiogroup" aria-label="Choose activity">
        {ACTIVITIES.map((activity) => {
          const { id, label, subtitle, Icon } = activity;
          const isSelected = selectedId === id;

          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`activity-card${isSelected ? ' activity-card--selected' : ''}`}
              onClick={() => onSelect(id)}
            >
              <span className="activity-card__icon" aria-hidden="true">
                <Icon size={28} strokeWidth={1.8} />
              </span>
              <span className="activity-card__title">{label}</span>
              <span className="activity-card__subtitle">{subtitle}</span>
            </button>
          );
        })}
      </div>

      {showOtherInput && (
        <div className="activity-grid__other">
          <label htmlFor="activity-other-input" className="activity-grid__other-label">
            What did you do?
          </label>
          <input
            id="activity-other-input"
            type="text"
            className="activity-grid__other-input"
            value={otherActivity}
            onChange={(event) => onOtherActivityChange?.(event.target.value)}
            placeholder="e.g. Swimming"
            maxLength={80}
          />
        </div>
      )}
    </div>
  );
};

export default ActivityGrid;
