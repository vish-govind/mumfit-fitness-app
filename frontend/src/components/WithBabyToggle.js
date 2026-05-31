import React from 'react';
import { LuBaby } from 'react-icons/lu';
import './WithBabyToggle.css';

// User-facing copy kept in one place for tone/inclusivity reviews (SCRUM-90).
const COPY = {
  title: 'With baby?',
  subtitle: 'Looking after someone during this session',
};

const WithBabyToggle = ({ value = false, onChange }) => {
  const handleToggle = () => onChange(!value);

  const handleKeyDown = (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      handleToggle();
    }
  };

  return (
    <div
      className="with-baby"
      onClick={handleToggle}
      role="presentation"
    >
      <span className="with-baby__icon" aria-hidden="true">
        <LuBaby />
      </span>

      <div className="with-baby__text">
        <span className="with-baby__title">{COPY.title}</span>
        <span className="with-baby__subtitle">{COPY.subtitle}</span>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label="With baby"
        className={`with-baby__switch${value ? ' with-baby__switch--on' : ''}`}
        onClick={(event) => {
          event.stopPropagation();
          handleToggle();
        }}
        onKeyDown={handleKeyDown}
      >
        <span className="with-baby__thumb" aria-hidden="true" />
      </button>
    </div>
  );
};

export default WithBabyToggle;
