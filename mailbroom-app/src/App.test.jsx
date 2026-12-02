import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const mocks = vi.hoisted(() => ({
  mail: {
    getStoredCredentials: vi.fn(),
    loadSenders: vi.fn(),
    cancelActiveRequests: vi.fn(),
    keepSender: vi.fn(),
    unsubscribe: vi.fn(),
    isActive: true,
  },
  history: { read: vi.fn(), save: vi.fn() },
}));

vi.mock('./mailService.js', () => ({ mailService: mocks.mail }));
vi.mock('./history', () => ({ reviewHistory: mocks.history }));
vi.mock('./settings', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    settingsStore: { read: async () => actual.DEFAULT_SETTINGS },
  };
});

const sender = { from: 'Deals <deals@example.com>', count: 8, opened: 0 };

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  mocks.mail.getStoredCredentials.mockResolvedValue({ user: 'reader@example.com' });
  mocks.mail.loadSenders.mockResolvedValue([sender]);
  mocks.mail.keepSender.mockResolvedValue(undefined);
  mocks.mail.unsubscribe.mockResolvedValue({ ok: true });
  mocks.history.read.mockResolvedValue([]);
  mocks.history.save.mockResolvedValue([]);
});

afterEach(() => {
  vi.useRealTimers();
});

async function review(action) {
  render(<App />);
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: /Start cleaning/ }));
  });
  fireEvent.click(screen.getByRole('button', { name: action }));
  await act(async () => { await vi.advanceTimersByTimeAsync(280); });
}

describe('review undo through the updated app components', () => {
  it.each(['Keep', 'Unsubscribe'])('undo restores the sender and cancels a pending %s', async (action) => {
    await review(action);
    expect(screen.getByRole('heading', { name: 'All swept up.' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: `Undo ${action} for ${sender.from}` }));

    expect(screen.getByRole('heading', { name: 'Deals' })).toBeInTheDocument();
    expect(screen.getByText('0 of 1 reviewed')).toBeInTheDocument();
    expect(screen.queryByText(/Undid (Keep|Unsubscribe)/)).not.toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(6000); });
    expect(mocks.mail.keepSender).not.toHaveBeenCalled();
    expect(mocks.mail.unsubscribe).not.toHaveBeenCalled();
    expect(mocks.history.save).not.toHaveBeenCalled();
  });

  it('saves Keep only after the undo window closes', async () => {
    await review('Keep');
    expect(mocks.mail.keepSender).not.toHaveBeenCalled();
    expect(mocks.history.save).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(6000); });
    expect(mocks.mail.keepSender).toHaveBeenCalledWith(sender);
    expect(mocks.history.save).toHaveBeenCalledWith(sender, 'kept');
  });
});
