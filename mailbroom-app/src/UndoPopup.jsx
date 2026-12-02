export default function UndoPopup({ pending, onUndo }) {
  const [latest, ...older] = [...pending].reverse();
  if (!latest) return <div className="undo-container" aria-hidden="true" />;

  const renderAction = (sender) => (
    <>
      <span className="undo-message" title={sender.from}>
        {sender.action === 'keep' ? 'Keeping emails from' : 'Unsubscribing from'} {sender.from}…
      </span>
      <button title={`Undo ${sender.action === 'keep' ? 'Keep' : 'Unsubscribe'} for ${sender.from}`} aria-label={`Undo ${sender.action === 'keep' ? 'Keep' : 'Unsubscribe'} for ${sender.from}`} onClick={() => onUndo(sender)}>Undo</button>
    </>
  );

  return (
    <div className="undo-container">
      <div className="undo-bar">
        <div className="undo-action" role="status">{renderAction(latest)}</div>
        {older.length > 0 && (
          <details className="undo-more">
            <summary aria-label="Show older available undos">⋯</summary>
            <div className="undo-history">
              <p>Other available undos</p>
              <ul aria-label="Older available undos">
                {older.map((sender) => (
                  <li key={sender.from} className="undo-action">{renderAction(sender)}</li>
                ))}
              </ul>
            </div>
          </details>
        )}
      </div>
    </div>
  );
}
