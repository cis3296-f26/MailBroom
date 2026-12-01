import Login from '../Login';
import LoadingBroom from './LoadingBroom';

export default function LoginPanel({
  loading,
  oauthPending = false,
  status,
  onLogin,
  onMicrosoftLogin,
  onCancelMicrosoftLogin,
}) {
  return (
    <section className="login-panel" aria-label="Connect your inbox">
      <h2>A little less inbox clutter.</h2>
      <p className="login-intro">
        Sign in with Microsoft or use an App Password to scan your inbox and sweep away promotional clutter.
      </p>
      {oauthPending && (
        <div
          role="status"
          style={{
            maxWidth: 420,
            margin: '0 auto 14px',
            padding: '10px 14px',
            borderRadius: 10,
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#1e40af',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <span>Finish signing in with Microsoft in your browser…</span>
          {onCancelMicrosoftLogin && (
            <button
              type="button"
              onClick={onCancelMicrosoftLogin}
              style={{
                background: 'none',
                border: 'none',
                color: '#1d4ed8',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
                textDecoration: 'underline',
                padding: 0,
                whiteSpace: 'nowrap',
              }}
            >
              Cancel
            </button>
          )}
        </div>
      )}
      <Login
        onLogin={onLogin}
        onMicrosoftLogin={onMicrosoftLogin}
        loading={loading}
      />
      {loading && <LoadingBroom message="Connecting to mail server..." />}
      {status && (
        <p
          role="alert"
          style={{ maxWidth: 420, margin: '16px auto', color: '#b45309' }}
        >
          {status}
        </p>
      )}
    </section>
  );
}
