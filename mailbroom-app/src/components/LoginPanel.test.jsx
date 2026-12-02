import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import LoginPanel from './LoginPanel';

describe('LoginPanel', () => {
  it('shows the connection progress while login is loading', () => {
    render(<LoginPanel loading status="" onLogin={vi.fn()} />);

    expect(screen.getByRole('status')).toHaveTextContent('Connecting to mail server...');
    expect(screen.getByRole('button', { name: 'Connecting & Verifying...' })).toBeDisabled();
  });

  it('announces a login error to the user', () => {
    render(
      <LoginPanel
        loading={false}
        status="Sign in failed. Please try again."
        onLogin={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Sign in failed. Please try again.');
  });

  it('passes submitted credentials to the app login handler', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn();
    render(<LoginPanel loading={false} status="" onLogin={onLogin} />);

    await user.type(screen.getByPlaceholderText('you@example.com'), 'person@gmail.com');
    await user.type(screen.getByPlaceholderText('Google App Password'), 'abcd efgh ijkl mnop');
    await user.click(screen.getByRole('button', { name: 'Sign In & Sweep Clutter' }));

    expect(onLogin).toHaveBeenCalledWith(expect.objectContaining({
      user: 'person@gmail.com',
      pass: 'abcdefghijklmnop',
    }));
  });

  it('forwards Microsoft sign-in clicks to onMicrosoftLogin', async () => {
    const user = userEvent.setup();
    const onMicrosoftLogin = vi.fn();
    render(
      <LoginPanel
        loading={false}
        status=""
        onLogin={vi.fn()}
        onMicrosoftLogin={onMicrosoftLogin}
      />,
    );

    await user.type(screen.getByPlaceholderText('you@example.com'), 'user@outlook.com');
    await user.click(screen.getByRole('button', { name: 'Sign in with Microsoft' }));

    expect(onMicrosoftLogin).toHaveBeenCalledWith('user@outlook.com');
  });

  it('shows non-blocking OAuth banner with Cancel action while browser sign-in is pending', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(
      <LoginPanel
        loading={false}
        oauthPending
        status=""
        onLogin={vi.fn()}
        onMicrosoftLogin={vi.fn()}
        onCancelMicrosoftLogin={onCancel}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Finish signing in with Microsoft in your browser');
    expect(screen.getByRole('button', { name: 'Sign in with Microsoft' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
