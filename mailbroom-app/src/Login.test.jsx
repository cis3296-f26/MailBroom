import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Login from './Login';

describe('Login', () => {
  it('validates the email and app password before logging in', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn();
    render(<Login onLogin={onLogin} loading={false} />);

    await user.type(screen.getByPlaceholderText('you@example.com'), 'person@gmail.com');
    await user.type(screen.getByPlaceholderText('Google App Password'), '123');
    await user.click(screen.getByRole('button', { name: 'Sign In & Sweep Clutter' }));

    expect(screen.getByText('Please enter your App Password.')).toBeInTheDocument();
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('submits cleaned Gmail credentials with provider settings', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn();
    render(<Login onLogin={onLogin} loading={false} />);

    await user.type(screen.getByPlaceholderText('you@example.com'), 'person@gmail.com');
    await user.type(screen.getByPlaceholderText('Google App Password'), 'abcd efgh ijkl mnop');
    await user.click(screen.getByRole('button', { name: 'Sign In & Sweep Clutter' }));

    expect(onLogin).toHaveBeenCalledWith({
      user: 'person@gmail.com',
      pass: 'abcdefghijklmnop',
      host: 'imap.gmail.com',
      port: 993,
      smtpHost: 'smtp.gmail.com',
      smtpPort: 465,
      secure: true,
    });
  });

  it('disables the form while a login is loading', () => {
    render(<Login onLogin={vi.fn()} loading />);

    expect(screen.getByPlaceholderText('you@example.com')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Connecting & Verifying...' })).toBeDisabled();
  });
});
