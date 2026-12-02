import mailbroomLogo from '../assets/mailbroomlogo.png';
import RefreshLogo from './RefreshLogo';
import LogoutButton from './LogoutButton';

export default function AppHeader({
  authenticated,
  activePage,
  loading,
  onRefresh,
  onLogout,
  undoControl,
}) {
  return (
    <header className="app-header">
      {!authenticated && !loading && (
        <h1 className="app-brand">
          <img
            className="app-logo"
            src={mailbroomLogo}
            alt="MailBroom"
            width="2159"
            height="728"
          />
        </h1>
      )}
      {authenticated && activePage !== 'Settings' ? (
        <div className="app-header-actions">
          {activePage === 'Home'
            ? <RefreshLogo onRefresh={onRefresh} />
            : <span />}
          {undoControl}
          <LogoutButton onLogout={onLogout} />
        </div>
      ) : null}
    </header>
  );
}
