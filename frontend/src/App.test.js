import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

test('renders MLA Fitness App title', () => {
  render(<App />);
  const linkElement = screen.getByText("MLA Fitness App");
  expect(linkElement).toBeInTheDocument();
});

test('opens the logout confirmation modal and keeps the session when cancelled', async () => {
  localStorage.setItem('authToken', 'token');
  localStorage.setItem('userId', '7');
  localStorage.setItem('username', 'crystal');

  render(<App />);

  await userEvent.click(await screen.findByText('Logout'));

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
  expect(screen.getByText('Logout')).toBeInTheDocument();
});

test('logs the user out after confirmation and shows a success toast', async () => {
  localStorage.setItem('authToken', 'token');
  localStorage.setItem('userId', '7');
  localStorage.setItem('username', 'crystal');

  render(<App />);

  await userEvent.click(await screen.findByText('Logout'));
  await userEvent.click(screen.getByRole('button', { name: 'Log Out' }));

  await waitFor(() => {
    expect(localStorage.getItem('authToken')).toBeNull();
  });

  expect(localStorage.getItem('userId')).toBeNull();
  expect(localStorage.getItem('username')).toBeNull();
  expect(await screen.findByRole('button', { name: 'Login' })).toBeInTheDocument();
  expect(screen.getByText('Successfully logged out')).toBeInTheDocument();
});
