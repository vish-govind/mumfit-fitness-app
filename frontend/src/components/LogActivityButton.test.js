import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LogActivityButton, {
  buildLabel,
  FOOTER_TEXT,
} from './LogActivityButton';

describe('buildLabel', () => {
  it('falls back to a generic label when duration is missing', () => {
    expect(buildLabel(null)).toBe('Log activity');
    expect(buildLabel(undefined)).toBe('Log activity');
    expect(buildLabel(0)).toBe('Log activity');
  });

  it('pluralises correctly for 1 vs many', () => {
    expect(buildLabel(1)).toBe('Log 1 minute of activity');
    expect(buildLabel(15)).toBe('Log 15 minutes of activity');
    expect(buildLabel(60)).toBe('Log 60 minutes of activity');
  });
});

describe('LogActivityButton', () => {
  it('always renders the footer line', () => {
    render(<LogActivityButton duration={15} />);
    expect(screen.getByText(FOOTER_TEXT)).toBeInTheDocument();
  });

  it('shows the dynamic label reflecting the current duration', () => {
    render(<LogActivityButton duration={15} />);
    expect(
      screen.getByRole('button', { name: /Log 15 minutes of activity/ })
    ).toBeInTheDocument();
  });

  it('is disabled when the disabled prop is true', () => {
    render(<LogActivityButton duration={15} disabled />);

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
  });

  it('shows the loading state and blocks double clicks while submitting', async () => {
    const onClick = jest.fn();
    render(
      <LogActivityButton duration={15} isSubmitting onClick={onClick} />
    );

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveTextContent('Logging…');

    await userEvent.click(button);
    await userEvent.click(button);

    expect(onClick).not.toHaveBeenCalled();
  });

  it('is clickable when enabled and not submitting', async () => {
    const onClick = jest.fn();
    render(<LogActivityButton duration={15} onClick={onClick} />);

    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
