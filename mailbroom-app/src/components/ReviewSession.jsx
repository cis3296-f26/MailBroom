import LoadingBroom from './LoadingBroom';
import SenderCard from '../SenderCard';

export default function ReviewSession({
  loading,
  loadError,
  status,
  senders,
  decisions = [],
  emailsPerSession,
  swipePreference,
  colorMode = 'classic',
  onRetryLoad,
  onSignInAgain,
  onDecision,
}) {
  return (
    <div className="review-session">
      {loading && <LoadingBroom />}
      {loadError && !loading && (
        <div role="alert">
          <p>{loadError}</p>
          <button onClick={onRetryLoad}>Retry loading emails</button>
          <button onClick={onSignInAgain}>Sign in again</button>
        </div>
      )}
      {status && <p className="session-status" role="status">{status}</p>}

      {!loading && senders.length > 0 && (
        <SenderCard
          key={senders.map((sender) => sender.from).join('|')}
          senders={senders}
          decisions={decisions}
          onDecision={onDecision}
          swipePreference={swipePreference}
          colorMode={colorMode}
        />
      )}

      {!loading && !loadError && senders.length === 0 && (
        <p>
          No senders to review in this scan of up to {emailsPerSession} matching inbox emails.
        </p>
      )}
    </div>
  );
}