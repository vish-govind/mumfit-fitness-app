import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DurationSelector, { parseCustomMinutes } from './DurationSelector';

const Harness = ({ initial = null, onChangeSpy }) => {
  const [value, setValue] = useState(initial);
  return (
    <DurationSelector
      value={value}
      onChange={(next) => {
        setValue(next);
        onChangeSpy && onChangeSpy(next);
      }}
    />
  );
};

describe('parseCustomMinutes', () => {
  it.each([
    ['', null],
    ['   ', null],
    ['0', null],
    ['-5', null],
    ['1.5', null],
    ['abc', null],
    ['12abc', null],
    ['7', 7],
    ['25', 25],
  ])('parses %p as %p', (input, expected) => {
    expect(parseCustomMinutes(input)).toBe(expected);
  });
});

describe('DurationSelector', () => {
  it('shows the "How long?" heading and all preset tabs', () => {
    render(<Harness />);

    expect(screen.getByText('How long?')).toBeInTheDocument();
    [5, 10, 15, 20, 30, 45, 60].forEach((minutes) => {
      expect(
        screen.getByRole('radio', { name: `${minutes} min` })
      ).toBeInTheDocument();
    });
  });

  it('selecting a preset reports a positive whole number of minutes', async () => {
    const onChange = jest.fn();
    render(<Harness onChangeSpy={onChange} />);

    await userEvent.click(screen.getByRole('radio', { name: '15 min' }));

    expect(onChange).toHaveBeenLastCalledWith(15);
    expect(screen.getByRole('radio', { name: '15 min' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
  });

  it('typing a valid custom value reports it and deselects any preset', async () => {
    const onChange = jest.fn();
    render(<Harness initial={15} onChangeSpy={onChange} />);

    const customInput = screen.getByPlaceholderText('Custom');
    await userEvent.type(customInput, '25');

    expect(onChange).toHaveBeenLastCalledWith(25);
    expect(screen.getByRole('radio', { name: '15 min' })).toHaveAttribute(
      'aria-checked',
      'false'
    );
  });

  it('invalid custom input does not count as a valid duration', async () => {
    const onChange = jest.fn();
    render(<Harness onChangeSpy={onChange} />);

    const customInput = screen.getByPlaceholderText('Custom');
    await userEvent.type(customInput, '0');

    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(customInput).toHaveAttribute('aria-invalid', 'true');
    expect(
      screen.getByText('Enter a positive whole number of minutes.')
    ).toBeInTheDocument();
  });

  it('clearing the custom input also reports null (unset)', async () => {
    const onChange = jest.fn();
    render(<Harness onChangeSpy={onChange} />);

    const customInput = screen.getByPlaceholderText('Custom');
    await userEvent.type(customInput, '7');
    expect(onChange).toHaveBeenLastCalledWith(7);

    await userEvent.clear(customInput);
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('clicking a preset clears the custom input', async () => {
    render(<Harness />);

    const customInput = screen.getByPlaceholderText('Custom');
    await userEvent.type(customInput, '99');
    expect(customInput).toHaveValue(99);

    await userEvent.click(screen.getByRole('radio', { name: '10 min' }));
    expect(customInput).toHaveValue(null);
    expect(screen.getByRole('radio', { name: '10 min' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
  });
});
