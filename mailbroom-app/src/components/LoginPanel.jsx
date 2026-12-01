import Login from '../Login';
import LoadingBroom from './LoadingBroom';

export default function LoginPanel({ loading, status, onLogin, onMicrosoftLogin }) {
  return (
    <section className="login-panel" aria-label="Connect your inbox">
      <h2>A little less inbox clutter.</h2>
      <p className="login-intro">
        Sign in with Microsoft or use an App Password to scan your inbox and sweep away promotional clutter.
      </p>
      <Login onLogin={onLogin} onMicrosoftLogin={onMicrosoftLogin} loading={loading} />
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
