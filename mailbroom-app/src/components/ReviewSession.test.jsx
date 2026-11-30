import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ReviewSession from './ReviewSession';

const emptyProps = {
  loading: false,
  loadError: '',
  status: '',
  senders: [],
  failed: [],
  emailsPerSession: 100,
  swipePreference: 'buttons',
  onRetryLoad: vi.fn(),
  onSignInAgain: vi.fn(),
  onDecision: vi.fn(),
};

describe('ReviewSession', () => {
  it('shows the email scan loading state', () => {
    render(<ReviewSession {...emptyProps} loading />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading your emails...');
    expect(screen.queryByText(/No senders to review/)).not.toBeInTheDocument();
  });

  it('offers retry and sign-in actions after a load error', async () => {
    const user = userEvent.setup();
    const onRetryLoad = vi.fn();
    const onSignInAgain = vi.fn();
    render(
      <ReviewSession
        {...emptyProps}
        loadError="Could not load messages."
        onRetryLoad={onRetryLoad}
        onSignInAgain={onSignInAgain}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load messages.');
    await user.click(screen.getByRole('button', { name: 'Retry loading emails' }));
    await user.click(screen.getByRole('button', { name: 'Sign in again' }));

    expect(onRetryLoad).toHaveBeenCalledOnce();
    expect(onSignInAgain).toHaveBeenCalledOnce();
    expect(screen.queryByText(/No senders to review/)).not.toBeInTheDocument();
  });

  it('explains when a completed scan has no senders to review', () => {
    render(<ReviewSession {...emptyProps} />);

    expect(screen.getByText(
      'No senders to review in this scan of up to 100 matching inbox emails.',
    )).toBeInTheDocument();
  });

  it('preserves review progress and the selected swipe animation after the component split', async () => {
    const user = userEvent.setup();
    const senders = [
      { from: 'First <first@example.com>', count: 2, opened: 0 },
      { from: 'Second <second@example.com>', count: 3, opened: 0 },
    ];
    const { container, rerender } = render(
      <ReviewSession {...emptyProps} senders={senders} decisions={[{ sender: senders[0], action: 'keep' }]} colorMode="christmas" />,
    );

    expect(screen.getByText('1 of 2 reviewed')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Second' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Keep' }));
    expect(container.querySelector('.reindeer-parade-right')).toBeInTheDocument();

    rerender(<ReviewSession {...emptyProps} senders={senders} decisions={[]} colorMode="christmas" />);
    expect(screen.getByText('0 of 2 reviewed')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'First' })).toBeInTheDocument();
  });
});
