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

  it('shows the newest action and reveals older available undos through the dots', async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    const oldest = { from: 'First <first@example.com>', action: 'keep' };
    const middle = { from: 'Second <second@example.com>', action: 'unsubscribe' };
    const latest = { from: 'Latest <latest@example.com>', action: 'keep' };
    const { rerender } = render(<UndoPopup pending={[oldest, middle, latest]} onUndo={onUndo} />);

    expect(screen.getByRole('status')).toHaveTextContent('Keeping emails from Latest');
    const more = screen.getByLabelText('Show older available undos');
    expect(more.closest('details')).not.toHaveAttribute('open');
    await user.click(more);
    const olderButtons = screen.getAllByRole('button', { name: /Undo .* for (First|Second)/ });
    expect(olderButtons.map((button) => button.getAttribute('aria-label'))).toEqual([
      `Undo Unsubscribe for ${middle.from}`,
      `Undo Keep for ${oldest.from}`,
    ]);
    await user.click(olderButtons[0]);
    expect(onUndo).toHaveBeenCalledWith(middle);

    // Expired or undone entries disappear even while the list is open.
    rerender(<UndoPopup pending={[oldest, latest]} onUndo={onUndo} />);
    expect(screen.queryByText(/Unsubscribing from Second/)).not.toBeInTheDocument();
    rerender(<UndoPopup pending={[oldest]} onUndo={onUndo} />);
    expect(screen.queryByLabelText('Show older available undos')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Keeping emails from First');
    rerender(<UndoPopup pending={[]} onUndo={onUndo} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
