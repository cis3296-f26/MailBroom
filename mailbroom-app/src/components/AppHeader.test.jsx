import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AppHeader from './AppHeader';

describe('AppHeader', () => {
  it('shows the logo while signed out', () => {
    render(
      <AppHeader
        authenticated={false}
        activePage="Home"
        loading={false}
        onRefresh={vi.fn()}
        onLogout={vi.fn()}
      />,
    );

    expect(screen.getByRole('img', { name: 'MailBroom' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  });

  it('lets an authenticated user refresh from Home and sign out', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const onLogout = vi.fn();
    render(
      <AppHeader
        authenticated
        activePage="Home"
        loading={false}
        onRefresh={onRefresh}
        onLogout={onLogout}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Refresh emails' }));
    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(onRefresh).toHaveBeenCalledOnce();
    expect(onLogout).toHaveBeenCalledOnce();
    expect(screen.queryByRole('img', { name: 'MailBroom' })).not.toBeInTheDocument();
  });
});
