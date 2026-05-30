import React, { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Clock, Droplets, Flame, Minus, Plus, Snowflake } from 'lucide-react';
import { decrementWater, getWaterToday, incrementWater } from '../api';
import './StatsTopCards.css';

const WATER_MIN = 0;
const WATER_TARGET_GLASSES = 8;

const STREAK_TOOLTIP_TITLE = 'Streak freeze available!';
const STREAK_TOOLTIP_BODY = 'Use on rest days to keep your streak';

const streakHelperText = (streak, longestStreak, freezeCount) => {
  if (streak <= 0) {
    return 'Log activity today to start your streak';
  }

  const bestStreak = Number(longestStreak) || streak;
  let freezeText = '';
  if (freezeCount > 0) {
    freezeText = ` ${freezeCount} freeze${freezeCount === 1 ? '' : 's'} available`;
  }
  return `You are doing an incredible job, mama! Best streak: ${bestStreak} days.${freezeText}`;
};

const StatsTopCards = ({ currentUser, currentStreak = 0, bestStreak = 0, restDays = 0, freezeCount = 0, onFreeze }) => {
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const tooltipRef = useRef(null);

  useEffect(() => {
    const fetchWater = async () => {
      try {
        const summary = await getWaterToday();
        setWaterGlasses(Number(summary.glasses) || 0);
      } catch (error) {
        console.error('Failed to load water summary', error);
        setWaterGlasses(0);
      }
    };

    fetchWater();
  }, [currentUser]);

  useEffect(() => {
    if (!tooltipOpen) return undefined;

    const handlePointerDown = (event) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target)) {
        setTooltipOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [tooltipOpen]);

  const handleDecrement = useCallback(async () => {
    try {
      const summary = await decrementWater();
      setWaterGlasses(Number(summary.glasses) || 0);
    } catch (error) {
      console.error('Failed to decrement water', error);
    }
  }, []);

  const handleIncrement = useCallback(async () => {
    try {
      const summary = await incrementWater();
      setWaterGlasses(Number(summary.glasses) || 0);
    } catch (error) {
      console.error('Failed to increment water', error);
    }
  }, []);

  const toggleTooltip = (event) => {
    event.stopPropagation();
    setTooltipOpen((open) => !open);
  };

  const streakCount = Number(currentStreak) || 0;
  const bestStreakValue = Math.max(Number(bestStreak) || 0, streakCount);
  const restDayCount = Number(restDays) || 0;
  const streakUnit = streakCount === 1 ? 'day' : 'days';
  const freezeAvailable = Number(freezeCount) > 0;

  return (
    <section className="stats-top-cards" aria-label="Daily statistics overview">
      <article className="stats-top-card stats-top-card--streak">
        <div className="stats-top-card__deco-wrap" aria-hidden="true">
          <div className="stats-top-card__deco" />
        </div>

        <div className="stats-top-card__streak-main">
          <div className="stats-top-card__header">
            <span className="stats-top-card__icon-badge stats-top-card__icon-badge--streak" aria-hidden="true">
              <Flame size={16} strokeWidth={2} />
            </span>
            <p className="stats-top-card__label stats-top-card__label--streak">Current Streak</p>
          </div>

          <p className="stats-top-card__value-row">
            <span className="stats-top-card__value-num">{streakCount}</span>
            <span className="stats-top-card__value-unit">{streakUnit}</span>
          </p>

          <p className="stats-top-card__helper stats-top-card__helper--streak">
            {streakHelperText(streakCount, bestStreakValue, freezeCount)}
          </p>

          <p className="stats-top-card__helper stats-top-card__helper--streak" aria-live="polite">
            Best: {bestStreakValue} {bestStreakValue === 1 ? 'day' : 'days'}
          </p>
        </div>

        <div className="stats-top-card__freeze-wrap" ref={tooltipRef}>
          <button
            type="button"
            className="stats-top-card__freeze-btn"
            aria-label="Streak info"
            aria-expanded={tooltipOpen}
            onClick={toggleTooltip}
            disabled={!freezeAvailable}
            title={freezeAvailable ? 'Use streak freeze' : 'No streak freezes available'}
          >
            <Snowflake size={20} strokeWidth={2} aria-hidden="true" />
          </button>
          {freezeAvailable && typeof onFreeze === 'function' ? (
            <button
              type="button"
              className="stats-top-card__freeze-action"
              onClick={onFreeze}
              aria-label="Freeze streak for today"
            >
              Freeze day
            </button>
          ) : null}
          <div
            className={`stats-top-card__tooltip${tooltipOpen ? ' stats-top-card__tooltip--open' : ''}`}
            role="tooltip"
          >
            <p className="stats-top-card__tooltip-title">{STREAK_TOOLTIP_TITLE}</p>
            <p className="stats-top-card__tooltip-body">{STREAK_TOOLTIP_BODY}</p>
          </div>
        </div>
      </article>

      <article className="stats-top-card stats-top-card--water">
        <div className="stats-top-card__water-main">
          <div className="stats-top-card__header">
            <span className="stats-top-card__icon-badge stats-top-card__icon-badge--water" aria-hidden="true">
              <Droplets size={20} strokeWidth={2} />
            </span>
            <p className="stats-top-card__label stats-top-card__label--water">Water Today</p>
          </div>

          <p className="stats-top-card__value-row stats-top-card__value-row--water">
            <span className="stats-top-card__value-num stats-top-card__value-num--water">{waterGlasses}</span>
            <span className="stats-top-card__value-unit stats-top-card__value-unit--water">
              / {WATER_TARGET_GLASSES} glasses
            </span>
          </p>

          <p className="stats-top-card__helper stats-top-card__helper--water">Keep it up, mama!</p>
        </div>

        <div className="stats-top-card__water-controls">
          <button
            type="button"
            className="stats-top-card__control-btn"
            aria-label="Remove one glass of water"
            disabled={waterGlasses <= WATER_MIN}
            onClick={handleDecrement}
          >
            <Minus size={14} strokeWidth={2} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="stats-top-card__control-btn"
            aria-label="Add one glass of water"
            disabled={waterGlasses >= WATER_TARGET_GLASSES}
            onClick={handleIncrement}
          >
            <Plus size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </article>

      <article className="stats-top-card stats-top-card--rest">
        <div className="stats-top-card__rest-main">
          <span className="stats-top-card__icon-badge stats-top-card__icon-badge--rest" aria-hidden="true">
            <Clock size={16} strokeWidth={2} />
          </span>
          <div className="stats-top-card__body stats-top-card__body--rest">
            <p className="stats-top-card__label stats-top-card__label--rest">Rest Days This Week</p>
            <p className="stats-top-card__helper stats-top-card__helper--rest">Rest is part of recovery</p>
          </div>
        </div>
        <p className="stats-top-card__rest-value">
          <span className="stats-top-card__rest-num">{restDayCount}</span>
          <span className="stats-top-card__rest-unit">{restDayCount === 1 ? 'day' : 'days'}</span>
        </p>
      </article>
    </section>
  );
};

StatsTopCards.propTypes = {
  currentUser: PropTypes.string,
  currentStreak: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  bestStreak: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  restDays: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  freezeCount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onFreeze: PropTypes.func,
};

export default StatsTopCards;
export { WATER_MIN, WATER_TARGET_GLASSES };
