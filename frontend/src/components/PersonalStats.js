import React, { useState } from 'react';
import './PersonalStats.css';

const FireIcon = ({ isInactive }) => (
  <svg
    className={`streak-fire-icon ${isInactive ? 'streak-fire-icon-inactive' : 'streak-fire-icon-active'}`}
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M13.5 2.5c.3 2.2-.7 3.8-1.8 5.1-.8 1-1.6 1.8-1.7 3.1-.1 1.5.8 2.5 2.1 2.5 1.8 0 3-1.4 3-3.6 0-1.1-.3-2.3-1-3.7 3.6 2 5.9 5.7 5.9 9.3 0 4.1-3.2 7.3-7.5 7.3S5 19.3 5 15.2c0-3.2 2-6.5 5-8.7 0 .8.3 1.6.9 2.1.2-2.6 1.3-4.7 2.6-6.1Z" />
  </svg>
);

const PencilIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
  </svg>
);

const CheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F54996" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const PersonalStats = ({ age, weight, height, streak, onEditStat }) => {
  const [editingStat, setEditingStat] = useState(null);
  const [editValue, setEditValue] = useState('');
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

  const handlePencilClick = (e, stat) => {
    e.stopPropagation();
    if (!stat.editable) return;
    setEditingStat(stat.key);
    setEditValue(stat.raw || '');
  };

  const handleSave = (key) => {
    if (onEditStat) {
      onEditStat(key, editValue);
    }
    setEditingStat(null);
  };

  const handleCancel = () => {
    setEditingStat(null);
  };

  const handleKeyDown = (e, key) => {
    if (e.key === 'Enter') handleSave(key);
    if (e.key === 'Escape') handleCancel();
  };

  return (
    <div className="personal-stats">
      {stats.map((stat) => (
        <div
          className={`stat-card ${stat.editable ? 'stat-card-editable' : ''} ${editingStat === stat.key ? 'stat-card-editing' : ''}`}
          key={stat.key}
        >
          <span className="stat-label">{stat.label}</span>
          {editingStat === stat.key ? (
            <div className="stat-edit-row">
              <input
                className="stat-edit-input"
                type={stat.key === 'height' ? 'text' : 'number'}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, stat.key)}
                autoFocus
              />
              <button className="stat-action-btn stat-save-btn" onClick={() => handleSave(stat.key)}>
                <CheckIcon />
              </button>
              <button className="stat-action-btn stat-cancel-btn" onClick={handleCancel}>
                <CloseIcon />
              </button>
            </div>
          ) : (
            <>
              {stat.value !== null ? (
                <span className="stat-value">
                  {stat.icon && <span className="stat-icon">{stat.icon}</span>}
                  {stat.value}
                </span>
              ) : (
                <span className="stat-value-empty" onClick={(e) => handlePencilClick(e, stat)}>
                  Set
                </span>
              )}
              {stat.editable && stat.value !== null && (
                <button className="pencil-btn" onClick={(e) => handlePencilClick(e, stat)}>
                  <PencilIcon />
                </button>
              )}
            </>
          )}
        </div>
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
          {streakCount > 0 ? `${streakCount} Days Active!` : 'Start today to build your streak!'}
        </span>
      </div>
    </div>
  );
};

export default PersonalStats;
