import LogoutButton from './LogoutButton';
import { TurkeyIllustration } from './TurkeyParade';
import { ReindeerIllustration } from './ReindeerParade';
import ThemeBanner from './ThemeBanner';

function SettingIcon({ type }) {
  const paths = {
    account: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-3a8 8 0 0 1 16 0v3" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 6 9 7 9-7" /></>,
    swipe: <><path d="M4 8h16m-4-4 4 4-4 4M20 16H4m4-4-4 4 4 4" /></>,
  };
  return <span className={`setting-icon icon-${type}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type]}</svg></span>;
}

export default function Settings({ settings, ready, saving, message, error, onChange, onRetry, authenticated, email, profileLoading, profileError, onProfileRetry, onHome, onLogout, version }) {
  return (
    <section className="settings-page" aria-labelledby="settings-heading">
      <div className="page-heading"><h1 id="settings-heading">Settings</h1><p>Make your next sweep your own.</p></div>
      <ThemeBanner colorMode={settings.colorMode} />
      <section className="settings-card account-card" aria-label="My email account">
        <SettingIcon type="account" />
        <div className="setting-copy"><h2>My email account</h2><p className="account-email">{!authenticated ? 'No account connected' : email || (profileLoading ? 'Loading account…' : 'Connected to Gmail')}</p>
          {profileError && <><p role="status">Your email address couldn’t be loaded.</p><button className="settings-text-button" onClick={onProfileRetry}>Try again</button></>}
          {!authenticated && <button className="settings-text-button" onClick={onHome}>Sign in with Google</button>}
          {email && <span className="account-connected">Connected</span>}
        </div>
      </section>

      <section aria-labelledby="appearance-heading">
        <h2 className="settings-section-title" id="appearance-heading">Appearance</h2>
        <fieldset className="settings-card color-mode-field" disabled={!ready || saving}>
          <legend className="color-mode-legend">Color mode</legend>
          <p className="color-mode-description" id="color-mode-help">A little color. A little more you.</p>
          <div className="color-mode-options" aria-describedby="color-mode-help">
            {[
              { value: 'classic', name: 'Classic', detail: 'Warm cream & ocean blue', decoration: '◌' },
              { value: 'princess', name: 'Pretty Princess', detail: 'Blush pink & lilac dreams', decoration: '✧' },
              { value: 'turkey', name: 'Turkey Season', detail: 'Pumpkin, cranberry & golden leaves' },
              { value: 'christmas', name: 'Christmas', detail: 'Evergreen, cranberry & holiday gold' },
            ].map((mode) => (
              <label className={`color-mode-option mode-${mode.value}`} key={mode.value}>
                <input type="radio" name="color-mode" value={mode.value} checked={settings.colorMode === mode.value} onChange={() => onChange({ colorMode: mode.value })} />
                <span className="mode-preview" aria-hidden="true">
                  <span className="mode-preview-sparkle">{mode.value === 'turkey'
                    ? <TurkeyIllustration className="mode-preview-turkey" />
                    : mode.value === 'christmas'
                      ? <ReindeerIllustration className="mode-preview-reindeer" />
                      : mode.decoration}</span>
                  <span className="mode-preview-card"><span /><span /><span /></span>
                  <span className="mode-preview-nav"><i /><i /><i /></span>
                </span>
                <span className="mode-option-heading"><span>{mode.name}</span><span className="mode-check" aria-hidden="true">✓</span></span>
                <span className="mode-option-detail">{mode.detail}</span>
                <span className="mode-swatches" aria-hidden="true"><i /><i /><i /><i /></span>
              </label>
            ))}
          </div>
          <p className="setting-hint">Your colors follow you through every sweep.</p>
        </fieldset>
      </section>

      <section aria-labelledby="preferences-heading">
        <h2 className="settings-section-title" id="preferences-heading">Cleaning preferences</h2>
        <div className="settings-card preferences-card">
          <div className="setting-field">
            <div className="setting-label-row"><SettingIcon type="mail" /><div className="setting-copy"><label htmlFor="session-size">Emails per session</label><p id="session-size-help">Scan up to your chosen number of matching inbox emails.</p></div></div>
            <select 
              id="session-size" 
              aria-describedby="session-size-help" 
              value={settings.emailsPerSession} 
              disabled={!ready || saving} 
              onChange={(event) => onChange({ emailsPerSession: Number(event.target.value) })}
            >
              <option value={50}>50 emails</option>
              <option value={100}>100 emails</option>
              <option value={150}>150 emails</option>
              <option value={200}>200 emails</option>
              <option value={250}>250 emails</option>
              <option value={300}>300 emails</option>
            </select>
          </div>
          <div className="setting-field">
            <div className="setting-label-row"><SettingIcon type="swipe" /><div className="setting-copy"><label htmlFor="swipe-preference">Review controls</label><p id="swipe-help">Choose how you review senders.</p></div></div>
            <select id="swipe-preference" aria-describedby="swipe-help" value={settings.swipePreference} disabled={!ready || saving} onChange={(event) => onChange({ swipePreference: event.target.value })}>
              <option value="swipe">Swipe only</option>
              <option value="buttons">Buttons only</option>
              <option value="both">Both</option>
            </select>
            <p className="setting-hint">{settings.swipePreference === 'buttons' ? 'Use the Unsubscribe and Keep buttons. Swipe gestures are off.' : settings.swipePreference === 'swipe' ? 'Swipe left to unsubscribe or right to keep. Action buttons are hidden.' : 'Swipe left to unsubscribe or right to keep, or use the buttons.'}</p>
          </div>
        </div>
        {error ? <div className="settings-feedback" role="alert"><p>{error}</p>{!ready && <button className="settings-text-button" onClick={onRetry}>Try again</button>}</div> : <p className="settings-feedback" role="status">{!ready ? 'Loading preferences…' : saving ? 'Saving…' : message}</p>}
      </section>

      <section aria-labelledby="account-help-heading">
        <h2 className="settings-section-title" id="account-help-heading">Account &amp; support</h2>
        <div className="settings-card settings-support">
          <details><summary>Privacy &amp; permissions</summary><div className="settings-details"><p>MailBroom reads matching inbox emails to group senders and show previews. Your choices, history, and preferences are saved on this device.</p><p>Unsubscribing may send a request or open a sender’s unsubscribe page. If that fails, MailBroom tries to filter future emails from that sender out of your inbox.</p><p>To revoke MailBroom’s access, open your email provider’s security settings and revoke the app password you created for MailBroom.</p></div></details>
          <details><summary>Help &amp; about</summary><div className="settings-details"><p>Review one sender at a time. Choose Keep for emails you enjoy, or Unsubscribe for the rest. You have six seconds to undo Keep or Unsubscribe and bring the sender back.</p><p>History shows your saved decisions. Unsubscribe requests can take time to take effect.</p><p>MailBroom {version}</p></div></details>
          {authenticated && <LogoutButton className="settings-signout" onLogout={onLogout} />}
        </div>
      </section>
    </section>
  );
}
