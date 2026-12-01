import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import UndoPopup from './UndoPopup';

describe('UndoPopup', () => {
  it('shows pending unsubscribe actions and passes the sender to undo', async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    const sender = { from: 'Deals <deals@example.com>', action: 'unsubscribe' };
    render(<UndoPopup pending={[sender]} onUndo={onUndo} />);

    expect(screen.getByText(/Unsubscribing from Deals <deals@example.com>/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo Unsubscribe for Deals <deals@example.com>' }));

    expect(onUndo).toHaveBeenCalledWith(sender);
  });

  it('offers undo for a pending Keep decision', async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    const sender = { from: 'Deals <deals@example.com>', action: 'keep' };
    render(<UndoPopup pending={[sender]} onUndo={onUndo} />);

    expect(screen.getByText(/Keeping emails from Deals/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo Keep for Deals <deals@example.com>' }));

    expect(onUndo).toHaveBeenCalledWith(sender);
  });
});
