import React from 'react';

const PersonalStats = ({ age, weight, height, streak }) => {
  const stats = [
    { label: 'AGE', value: `${age} yrs` },
    { label: 'WEIGHT', value: `${weight} kg` },
    { label: 'HEIGHT', value: height },
    { label: 'STREAK', value: streak, icon: '\uD83D\uDD25' },
  ];

  return (
    <div className="personal-stats">
      {stats.map((stat) => (
        <div className="stat-card" key={stat.label}>
          <span className="stat-label">{stat.label}</span>
          <span className="stat-value">
            {stat.icon && <span className="stat-icon">{stat.icon}</span>}
            {stat.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default PersonalStats;
