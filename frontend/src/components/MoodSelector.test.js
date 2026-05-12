import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MoodSelector, { MOODS } from './MoodSelector';

const Harness = ({ initial = null, onChangeSpy }) => {
  const [value, setValue] = useState(initial);
  return (
    <MoodSelector
      value={value}
      onChange={(next) => {
        setValue(next);
        onChangeSpy && onChangeSpy(next);
      }}
    />
  );
};

describe('MoodSelector', () => {
  it('exposes exactly four moods aligned to the backend enum', () => {
    expect(MOODS.map((m) => m.id)).toEqual([
      'energized',
      'good',
      'tired',
      'pushing',
    ]);
  });

  it('renders the section heading and all four labels', () => {
    render(<Harness />);

    expect(screen.getByText('How did it feel?')).toBeInTheDocument();
    ['Energized', 'Good', 'Tired but did it', 'Pushing through'].forEach(
      (label) => {
        expect(screen.getByRole('radio', { name: label })).toBeInTheDocument();
      }
    );
  });

  it('selecting a mood reports its id and marks it aria-checked', async () => {
    const onChange = jest.fn();
    render(<Harness onChangeSpy={onChange} />);

    await userEvent.click(screen.getByRole('radio', { name: 'Good' }));

    expect(onChange).toHaveBeenLastCalledWith('good');
    expect(screen.getByRole('radio', { name: 'Good' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
  });

  it('only one mood is selected at a time', async () => {
    render(<Harness />);

    await userEvent.click(screen.getByRole('radio', { name: 'Energized' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Pushing through' }));

    expect(screen.getByRole('radio', { name: 'Energized' })).toHaveAttribute(
      'aria-checked',
      'false'
    );
    expect(
      screen.getByRole('radio', { name: 'Pushing through' })
    ).toHaveAttribute('aria-checked', 'true');
  });

  it('clicking the selected mood again clears the selection', async () => {
    const onChange = jest.fn();
    render(<Harness initial="good" onChangeSpy={onChange} />);

    await userEvent.click(screen.getByRole('radio', { name: 'Good' }));

    expect(onChange).toHaveBeenLastCalledWith(null);
  });
});
