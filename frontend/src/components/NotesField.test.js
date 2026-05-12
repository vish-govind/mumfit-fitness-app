import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NotesField, { NOTES_MAX_LENGTH } from './NotesField';

const Harness = ({ initial = '', maxLength, onChangeSpy }) => {
  const [value, setValue] = useState(initial);
  return (
    <NotesField
      value={value}
      maxLength={maxLength}
      onChange={(next) => {
        setValue(next);
        onChangeSpy && onChangeSpy(next);
      }}
    />
  );
};

describe('NotesField', () => {
  it('renders label and placeholder from the design', () => {
    render(<Harness />);

    expect(screen.getByText('Notes (optional)')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('How was your session? Any wins to celebrate?')
    ).toBeInTheDocument();
  });

  it('updates the value as the user types', async () => {
    const onChange = jest.fn();
    render(<Harness onChangeSpy={onChange} />);

    const textarea = screen.getByPlaceholderText(
      'How was your session? Any wins to celebrate?'
    );
    await userEvent.type(textarea, 'felt great');

    expect(textarea).toHaveValue('felt great');
    expect(onChange).toHaveBeenLastCalledWith('felt great');
  });

  it('allows submission with empty notes (optional field)', () => {
    render(<Harness initial="" />);

    const textarea = screen.getByPlaceholderText(
      'How was your session? Any wins to celebrate?'
    );
    expect(textarea).toHaveValue('');
    expect(textarea).not.toBeRequired();
  });

  it('enforces a sensible max length on the textarea', () => {
    render(<Harness />);

    const textarea = screen.getByPlaceholderText(
      'How was your session? Any wins to celebrate?'
    );
    expect(textarea).toHaveAttribute('maxlength', String(NOTES_MAX_LENGTH));
  });

  it('respects an overridden maxLength prop', () => {
    render(<Harness maxLength={200} />);

    const textarea = screen.getByPlaceholderText(
      'How was your session? Any wins to celebrate?'
    );
    expect(textarea).toHaveAttribute('maxlength', '200');
  });
});
