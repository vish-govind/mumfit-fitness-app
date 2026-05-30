import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { updateProfile } from '../api';
import './PersonalStats.css';

const FireIcon = ({ isInactive }) => (
  <span className={`streak-fire-icon ${isInactive ? 'streak-fire-icon-inactive' : 'streak-fire-icon-active'}`}>
    🔥
  </span>
);

const PencilIcon = () => (
  <svg className="stat-icon-svg stat-icon-svg--pencil" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
  </svg>
);

const CheckIcon = () => (
  <svg className="stat-icon-svg stat-icon-svg--check" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const CloseIcon = () => (
  <svg className="stat-icon-svg stat-icon-svg--close" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const STAT_RANGES = {
  age: { min: 1, max: 120, step: 1, message: 'Enter an age between 1 and 120 years.' },
  weight: { min: 1, max: 500, step: 0.1, message: 'Enter a weight between 1 and 500 kg.' },
  height: { min: 30, max: 300, step: 0.1, message: 'Enter a height between 30 and 300 cm.' },
};

const normalizeStatNumber = (value) => {
  const parsed = Number(String(value).trim());
  return Number.isFinite(parsed) ? parsed : null;
};

const PersonalStats = ({ age, weight, height, streak, bestStreak, onEditStat }) => {
  const [editingStat, setEditingStat] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [validationError, setValidationError] = useState('');
  const streakCount = Number(streak) || 0;

  const formatValue = (val, suffix) => {
    if (val === null || val === undefined || val === '') return null;
    return suffix ? `${val} ${suffix}` : val;
  };

  const stats = [
    { key: 'age', label: 'AGE', value: formatValue(age, 'yrs'), raw: age, editable: true },
    { key: 'weight', label: 'WEIGHT (kg)', value: formatValue(weight, 'kg'), raw: weight, editable: true },
    { key: 'height', label: 'HEIGHT (cm)', value: formatValue(height, 'cm'), raw: height, editable: true },
  ];

  const handleCardClick = (stat) => {
    if (!stat.editable || editingStat === stat.key) return;
    setEditingStat(stat.key);
    setEditValue(stat.raw || '');
    setValidationError('');
  };

  const validateStatValue = (key, value) => {
    const range = STAT_RANGES[key];
    const numericValue = normalizeStatNumber(value);

    if (!range) return '';
    if (numericValue === null) return range.message;
    if (numericValue < range.min || numericValue > range.max) return range.message;
    if (key === 'age' && !Number.isInteger(numericValue)) return 'Age must be a whole number.';

    return '';
  };

  const handleSave = async (key) => {
    const error = validateStatValue(key, editValue);
    if (error) {
      setValidationError(error);
      return;
    }

    const numericValue = normalizeStatNumber(editValue);
    
    // Call backend API to persist the change
    try {
      await updateProfile({ [key]: numericValue });
      if (onEditStat) {
        onEditStat(key, key === 'age' ? Math.round(numericValue) : numericValue);
      }
      setValidationError('');
      setEditingStat(null);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`Failed to save ${key}:`, err);
      setValidationError('Failed to save. Please try again.');
    }
  };

  const handleCancel = () => {
    setValidationError('');
    setEditingStat(null);
  };

  const handleKeyDown = (e, key) => {
    if (e.key === 'Enter') handleSave(key);
    if (e.key === 'Escape') handleCancel();
  };

  return (
    <div className="personal-stats">
      {stats.map((stat) => (
        editingStat === stat.key ? (
          <div
            className={`stat-card ${stat.editable ? 'stat-card-editable' : ''} ${editingStat === stat.key ? 'stat-card-editing' : ''}`}
            key={stat.key}
          >
            <span className="stat-label">{stat.label}</span>
            <div className="stat-edit-row">
              <input
                className="stat-edit-input"
                type="number"
                min={STAT_RANGES[stat.key].min}
                max={STAT_RANGES[stat.key].max}
                step={STAT_RANGES[stat.key].step}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, stat.key)}
                autoFocus
              />
              <button type="button" className="stat-action-btn stat-save-btn" onClick={() => handleSave(stat.key)}>
                <CheckIcon />
              </button>
              <button type="button" className="stat-action-btn stat-cancel-btn" onClick={handleCancel}>
                <CloseIcon />
              </button>
            </div>
            {validationError && <div className="stat-error-msg">{validationError}</div>}
          </div>
        ) : (
          <button
            type="button"
            className={`stat-card stat-card-button ${stat.editable ? 'stat-card-editable' : ''}`}
            key={stat.key}
            onClick={() => handleCardClick(stat)}
            aria-label={`Edit ${stat.label.toLowerCase()}`}
          >
            <span className="stat-label">{stat.label}</span>
            {stat.value === null ? (
              <span className="stat-value-empty">Set</span>
            ) : (
              <span className="stat-value">
                {stat.value}
              </span>
            )}
            {stat.editable && <span className="pencil-btn" aria-hidden="true"><PencilIcon /></span>}
          </button>
        )
      ))}

      {/* Dedicated Streak Card */}
      <div
        className="stat-card streak-card"
        aria-label={`Activity streak: ${streakCount} days`}
      >
        <span className="stat-label">STREAK</span>
        <span className="stat-value">
          <FireIcon isInactive={streakCount === 0} />
          {streakCount}
        </span>
        <span className="streak-tooltip">
          {streakCount > 0 ? `Best: ${Number(bestStreak) || streakCount} days` : 'Start today to build your streak!'}
        </span>
      </div>
    </div>
  );
};

export default PersonalStats;

FireIcon.propTypes = {
  isInactive: PropTypes.bool,
};

PersonalStats.propTypes = {
  age: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  weight: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  height: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  streak: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  bestStreak: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onEditStat: PropTypes.func,
};
