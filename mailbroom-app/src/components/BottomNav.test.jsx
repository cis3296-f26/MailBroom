import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import BottomNav from './BottomNav';

describe('BottomNav', () => {
  it('marks the active page and navigates to another page', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<BottomNav activePage="Home" onNavigate={onNavigate} />);

    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByRole('button', { name: 'Settings' }));

    expect(onNavigate).toHaveBeenCalledWith('Settings');
  });
});
