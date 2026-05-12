import React from 'react';
import { LuSparkles, LuLoader } from 'react-icons/lu';
import './LogActivityButton.css';

const FOOTER_TEXT = 'Remember: any movement is a victory';

const buildLabel = (duration) => {
  if (typeof duration !== 'number' || duration <= 0) {
    return 'Log activity';
  }
  return `Log ${duration} ${duration === 1 ? 'minute' : 'minutes'} of activity`;
};

const LogActivityButton = ({
  duration,
  disabled = false,
  isSubmitting = false,
  onClick,
}) => {
  const inactive = disabled || isSubmitting;

  return (
    <div className="log-activity-cta">
      <button
        type="submit"
        className={`log-activity-cta__button${
          inactive ? ' log-activity-cta__button--disabled' : ''
        }`}
        disabled={inactive}
        aria-disabled={inactive}
        aria-busy={isSubmitting}
        onClick={onClick}
      >
        {isSubmitting ? (
          <LuLoader className="log-activity-cta__icon log-activity-cta__icon--spin" aria-hidden="true" />
        ) : (
          <LuSparkles className="log-activity-cta__icon" aria-hidden="true" />
        )}
        <span>{isSubmitting ? 'Logging…' : buildLabel(duration)}</span>
      </button>
      <p className="log-activity-cta__footer">{FOOTER_TEXT}</p>
    </div>
  );
};

export default LogActivityButton;
export { buildLabel, FOOTER_TEXT };
