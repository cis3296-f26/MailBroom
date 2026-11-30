import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SenderCard from './SenderCard';

const senders = [
  {
    from: 'Deals <deals@example.com>',
    count: 8,
    opened: 2,
    latest: {
      timestamp: '2026-01-15T12:00:00Z',
      subject: 'This week’s deals',
      snippet: 'Save 20 percent',
    },
  },
];

describe('SenderCard', () => {
  it('keeps a sender using the button controls', async () => {
    const user = userEvent.setup();
    const onDecision = vi.fn();
    render(<SenderCard senders={senders} onDecision={onDecision} swipePreference="buttons" />);

    await user.click(screen.getByRole('button', { name: 'Keep' }));
    await waitFor(() => {
      expect(onDecision).toHaveBeenCalledWith(senders[0], 'keep');
    }, { timeout: 1000 });
  });

  it('requests unsubscribe using the button controls', async () => {
    const user = userEvent.setup();
    const onDecision = vi.fn();
    render(<SenderCard senders={senders} onDecision={onDecision} swipePreference="buttons" />);

    await user.click(screen.getByRole('button', { name: 'Unsubscribe' }));
    await waitFor(() => {
      expect(onDecision).toHaveBeenCalledWith(senders[0], 'unsubscribe');
    }, { timeout: 1000 });
  });
});
