import React, { forwardRef } from 'react';
import DatePicker from 'react-datepicker';
import CalendarTodayIcon from '@material-ui/icons/CalendarToday';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import 'react-datepicker/dist/react-datepicker.css';
import './DateHeader.css';

const formatDate = (date) =>
  date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

const DateTriggerButton = forwardRef(
  ({ onClick, displayLabel }, ref) => (
    <button
      type="button"
      className="date-header__trigger"
      onClick={onClick}
      ref={ref}
      aria-haspopup="dialog"
      aria-label={`Selected date: ${displayLabel}. Open calendar to change.`}
    >
      <CalendarTodayIcon className="date-header__icon" />
      <span className="date-header__label">{displayLabel}</span>
      <ExpandMoreIcon className="date-header__chevron" />
    </button>
  )
);
DateTriggerButton.displayName = 'DateTriggerButton';

const DateHeader = ({ selectedDate, onChange }) => {
  const displayLabel = formatDate(selectedDate);

  return (
    <div className="date-header">
      <DatePicker
        selected={selectedDate}
        onChange={onChange}
        customInput={<DateTriggerButton displayLabel={displayLabel} />}
        popperPlacement="bottom-start"
        maxDate={new Date()}
      />
    </div>
  );
};

export default DateHeader;
