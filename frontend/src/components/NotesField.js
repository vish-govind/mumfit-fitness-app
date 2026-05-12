import React from 'react';
import './NotesField.css';

export const NOTES_MAX_LENGTH = 1000;

const NotesField = ({ value, onChange, maxLength = NOTES_MAX_LENGTH }) => {
  return (
    <div className="notes-field">
      <label htmlFor="notes" className="notes-field__label">
        Notes (optional)
      </label>
      <textarea
        id="notes"
        className="notes-field__input"
        rows={3}
        placeholder="How was your session? Any wins to celebrate?"
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
};

export default NotesField;
