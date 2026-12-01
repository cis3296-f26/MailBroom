export default function UndoPopup({ pending, onUndo }) {
  return (
    <div className="undo-container">
      {pending.map((s) => (
        <div key={s.from} className="undo-bar" role="status">
          {s.action === 'keep' ? 'Keeping emails from' : 'Unsubscribing from'} {s.from}…{' '}
          <button aria-label={`Undo ${s.action === 'keep' ? 'Keep' : 'Unsubscribe'} for ${s.from}`} onClick={() => onUndo(s)}>Undo</button>
        </div>
      ))}
    </div>
  );
}