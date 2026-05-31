import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WithBabyToggle from './WithBabyToggle';

const Harness = ({ initial = false, onChangeSpy }) => {
  const [value, setValue] = useState(initial);
  return (
    <WithBabyToggle
      value={value}
      onChange={(next) => {
        setValue(next);
        onChangeSpy && onChangeSpy(next);
      }}
    />
  );
};

describe('WithBabyToggle', () => {
  it('renders the title and helper text from the design', () => {
    render(<Harness />);

    expect(screen.getByText('With baby?')).toBeInTheDocument();
    expect(
      screen.getByText('Looking after someone during this session')
    ).toBeInTheDocument();
  });

  it('defaults to off (aria-checked="false") when value is false', () => {
    render(<Harness initial={false} />);

    expect(screen.getByRole('switch', { name: 'With baby' })).toHaveAttribute(
      'aria-checked',
      'false'
    );
  });

  it('reports true when the switch is clicked from off', async () => {
    const onChange = jest.fn();
    render(<Harness onChangeSpy={onChange} />);

    await userEvent.click(screen.getByRole('switch', { name: 'With baby' }));

    expect(onChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('switch', { name: 'With baby' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
  });

  it('reports false when toggled off again', async () => {
    const onChange = jest.fn();
    render(<Harness initial={true} onChangeSpy={onChange} />);

    await userEvent.click(screen.getByRole('switch', { name: 'With baby' }));

    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('switch', { name: 'With baby' })).toHaveAttribute(
      'aria-checked',
      'false'
    );
  });

  it('toggles when the surrounding panel is clicked (easy tap target)', async () => {
    const onChange = jest.fn();
    render(<Harness onChangeSpy={onChange} />);

    await userEvent.click(screen.getByText('With baby?'));

    expect(onChange).toHaveBeenLastCalledWith(true);
  });

  it('toggles via keyboard (Space activates the switch)', async () => {
    const onChange = jest.fn();
    render(<Harness onChangeSpy={onChange} />);

    const switchEl = screen.getByRole('switch', { name: 'With baby' });
    switchEl.focus();
    await userEvent.keyboard(' ');

    expect(onChange).toHaveBeenLastCalledWith(true);
  });
});
