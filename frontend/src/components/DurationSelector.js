import React, { useState } from 'react';
import { FiClock } from 'react-icons/fi';
import './DurationSelector.css';

const DURATION_PRESETS = [5, 10, 15, 20, 30, 45, 60];

/*
 * Returns the parsed duration in whole minutes if `raw` is a valid positive
 * integer string, otherwise null. Used to keep "invalid custom input" from
 * counting as a real duration (FE-3 acceptance criteria).
 */
const parseCustomMinutes = (raw) => {
  const trimmed = String(raw).trim();
  if (trimmed === '') return null;
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isInteger(value) && value > 0 ? value : null;
};

const DurationSelector = ({ value, onChange }) => {
  const [customInput, setCustomInput] = useState('');

  const isPresetActive = (preset) =>
    customInput === '' && Number(value) === preset;

  const handlePresetClick = (preset) => {
    setCustomInput('');
    onChange(preset);
  };

  const handleCustomChange = (event) => {
    const next = event.target.value;
    setCustomInput(next);
    onChange(parseCustomMinutes(next));
  };

  const customInvalid =
    customInput !== '' && parseCustomMinutes(customInput) === null;

  return (
    <div className="duration-selector">
      <div className="duration-selector__heading">
        <FiClock aria-hidden="true" className="duration-selector__heading-icon" />
        <span>How long?</span>
      </div>

      <div
        className="duration-selector__presets"
        role="radiogroup"
        aria-label="Duration presets"
      >
        {DURATION_PRESETS.map((preset) => {
          const active = isPresetActive(preset);
          return (
            <button
              key={preset}
              type="button"
              role="radio"
              aria-checked={active}
              className={`duration-chip${active ? ' duration-chip--active' : ''}`}
              onClick={() => handlePresetClick(preset)}
            >
              {preset} min
            </button>
          );
        })}
      </div>

      <div className="duration-selector__custom">
        <label htmlFor="duration-custom" className="duration-selector__custom-label">
          Or enter:
        </label>
        <input
          id="duration-custom"
          type="number"
          inputMode="numeric"
          min="1"
          step="1"
          placeholder="Custom"
          value={customInput}
          onChange={handleCustomChange}
          aria-invalid={customInvalid}
          aria-describedby={customInvalid ? 'duration-custom-error' : undefined}
          className={`duration-selector__custom-input${
            customInvalid ? ' duration-selector__custom-input--invalid' : ''
          }`}
        />
        <span className="duration-selector__custom-suffix">minutes</span>
        {customInvalid && (
          <span id="duration-custom-error" className="duration-selector__error">
            Enter a positive whole number of minutes.
          </span>
        )}
      </div>
    </div>
  );
};

export default DurationSelector;
export { DURATION_PRESETS, parseCustomMinutes };
