import LoadingBroom from './LoadingBroom';
import SenderCard from '../SenderCard';

export default function ReviewSession({
  loading,
  loadError,
  status,
  senders,
  failed,
  emailsPerSession,
  swipePreference,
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
          onDecision={onDecision}
          swipePreference={swipePreference}
        />
      )}
      {failed.length > 0 && (
        <div className="card-failed">
          <p>Couldn't unsubscribe from {failed.length}:</p>
          <ul>{failed.map((failure) => <li key={failure}>{failure}</li>)}</ul>
        </div>
      )}

      {!loading && !loadError && senders.length === 0 && (
        <p>
          No senders to review in this scan of up to {emailsPerSession} matching inbox emails.
        </p>
      )}
    </div>
  );
}
