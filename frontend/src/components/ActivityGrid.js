import React from 'react';
import { ACTIVITIES } from './activities';
import './ActivityGrid.css';

const ActivityGrid = ({ selectedId, onSelect }) => {
  return (
    <div className="activity-grid" role="radiogroup" aria-label="Choose activity">
      {ACTIVITIES.map((activity) => {
        const { id, label, subtitle, iconSrc } = activity;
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
            <img
              className="activity-card__icon"
              src={iconSrc}
              alt=""
              aria-hidden="true"
            />
            <span className="activity-card__title">{label}</span>
            <span className="activity-card__subtitle">{subtitle}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ActivityGrid;
