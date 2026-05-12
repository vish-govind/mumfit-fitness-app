import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

/** Desktop bar logout — AppNav renders a second “Logout” in the mobile sheet. */
async function clickDesktopLogout() {
  await screen.findByRole('banner');
  const btn = document.querySelector('button.app-nav__logout');
  expect(btn).toBeTruthy();
  await userEvent.click(btn);
}

test('renders login when not authenticated', async () => {
  render(<App />);
  expect(await screen.findByRole('button', { name: 'Login' })).toBeInTheDocument();
});

test('opens the logout confirmation modal and keeps the session when cancelled', async () => {
  localStorage.setItem('authToken', 'token');
  localStorage.setItem('userId', '7');
  localStorage.setItem('username', 'crystal');

  render(<App />);

  await clickDesktopLogout();

  expect(screen.getByRole('dialog', { name: 'Log Out?' })).toBeInTheDocument();
  expect(
    screen.getByText('Are you sure you want to log out? Any unsaved changes may be lost.')
  ).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Log Out' })).toHaveFocus();
  });

  await userEvent.click(screen.getByRole('button', { name: 'Stay Logged In' }));

  await waitFor(() => {
    expect(screen.queryByRole('dialog', { name: 'Log Out?' })).not.toBeInTheDocument();
  });

  expect(localStorage.getItem('authToken')).toBe('token');
  expect(screen.getAllByRole('button', { name: 'Logout' }).length).toBeGreaterThan(0);
});

test('logs the user out after confirmation and shows a success toast', async () => {
  localStorage.setItem('authToken', 'token');
  localStorage.setItem('userId', '7');
  localStorage.setItem('username', 'crystal');

  render(<App />);

  await clickDesktopLogout();
  await userEvent.click(screen.getByRole('button', { name: 'Log Out' }));

  await waitFor(() => {
    expect(localStorage.getItem('authToken')).toBeNull();
  });

  expect(localStorage.getItem('userId')).toBeNull();
  expect(localStorage.getItem('username')).toBeNull();
  expect(await screen.findByRole('button', { name: 'Login' })).toBeInTheDocument();
  expect(screen.getByText('Successfully logged out')).toBeInTheDocument();
});
