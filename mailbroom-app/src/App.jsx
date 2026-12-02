import { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';
import './components/ChristmasTheme.css';
import { mailService as gmailApi } from './mailService.js';
import UndoPopup from './UndoPopup';
import { deferReview } from './pendingReview';
import BottomNav from './components/BottomNav';
import Welcome from './components/Welcome';
import History from './components/History';
import { reviewHistory } from './history';
import Settings from './components/Settings';
import { DEFAULT_SETTINGS, settingsStore } from './settings';
import packageInfo from '../package.json';
import AppHeader from './components/AppHeader';
import LoginPanel from './components/LoginPanel';
import ReviewSession from './components/ReviewSession';

const UNDO_MS = 6000;

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [activePage, setActivePage] = useState('Home');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [settingsReady, setSettingsReady] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [settingsRetry, setSettingsRetry] = useState(0);
  const settingsRef = useRef(DEFAULT_SETTINGS);
  const settingsSaveInFlight = useRef(false);
  const [accountEmail, setAccountEmail] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileRetry, setProfileRetry] = useState(0);
  const [historyEntries, setHistoryEntries] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [historyRetry, setHistoryRetry] = useState(0);
  const sessionEpoch = useRef(0);
  const historyRevision = useRef(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [failed, setFailed] = useState([]);
  const [senders, setSenders] = useState([]);
  const [sessionDecisions, setSessionDecisions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [oauthPending, setOauthPending] = useState(false);
  const [status, setStatus] = useState('');
  const [loadError, setLoadError] = useState('');
  const loadInFlight = useRef(false);
  const loginInFlight = useRef(false);
  const oauthAttemptId = useRef(0);
  const timers = useRef({});
  const [pending, setPending] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    settingsStore.read().then((saved) => {
      if (controller.signal.aborted) return;
      settingsRef.current = saved;
      setSettings(saved);
      setSettingsReady(true);
    }).catch(() => {
      if (!controller.signal.aborted) setSettingsError('Your preferences could not be loaded. Please try again.');
    });
    return () => controller.abort();
  }, [settingsRetry]);

  useEffect(() => {
    if (!isAuthenticated || activePage !== 'Settings' || accountEmail) return;
    const controller = new AbortController();
    gmailApi.getProfile({ signal: controller.signal }).then((profile) => {
      if (!profile?.emailAddress) throw new Error('Email address missing');
      if (!controller.signal.aborted) {
        setAccountEmail(profile.emailAddress);
        setProfileError('');
      }
    }).catch(() => {
      if (!controller.signal.aborted) setProfileError('Account details unavailable');
    });
    return () => controller.abort();
  }, [isAuthenticated, activePage, accountEmail, profileRetry]);

  useEffect(() => {
    document.documentElement.dataset.colorMode = settings.colorMode;
  }, [settings.colorMode]);

  const loadSenders = useCallback(async () => {
    if (loadInFlight.current) return;
    const epoch = sessionEpoch.current;
    loadInFlight.current = true;
    setLoading(true);
    setStatus('');
    setLoadError('');
    setFailed([]);

    try {
      if (epoch !== sessionEpoch.current) return;
      const data = await gmailApi.loadSenders(settingsRef.current.emailsPerSession);

      if (gmailApi.isActive && data) {
        setSenders(data);
        setSessionDecisions((items) => items.filter((item) => timers.current[item.sender.from] && data.some((sender) => sender.from === item.sender.from)));
      }
    } catch (err) {
      if (gmailApi.isCancelled(err)) {
        return;
      }
      console.error('Failed to load emails:', err);
      setLoadError(err.message || 'Failed to load emails. Please try again.');

      if (err.message?.includes('session expired') || err.message?.includes('401')) {
        setIsAuthenticated(false);
        setStatus('Session expired. Please log in again.');
      }
    } finally {
      if (gmailApi.isActive) {
        loadInFlight.current = false;
        setLoading(false);
      }
    }
  }, []);

  const updateSettings = async (changes) => {
    if (settingsSaveInFlight.current) return;
    settingsSaveInFlight.current = true;
    setSettingsSaving(true);
    setSettingsError('');
    setSettingsMessage('');
    try {
      const saved = await settingsStore.save({ ...settingsRef.current, ...changes });
      settingsRef.current = saved;
      setSettings(saved);
      setSettingsMessage('Preferences saved.');

      if (changes.emailsPerSession) {
        setSenders([]);
        loadSenders();
      }
    } catch {
      setSettingsError('Your change could not be saved. Please try again.');
    } finally {
      settingsSaveInFlight.current = false;
      setSettingsSaving(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    const controller = new AbortController();
    const revision = historyRevision.current;
    reviewHistory.read().then((entries) => {
      if (!controller.signal.aborted && revision === historyRevision.current) setHistoryEntries(entries);
    }).catch(() => {
      if (!controller.signal.aborted) setHistoryError('Your saved history could not be loaded. Please try again.');
    }).finally(() => {
      if (!controller.signal.aborted) setHistoryLoading(false);
    });
    return () => controller.abort();
  }, [isAuthenticated, historyRetry]);

  const recordReview = async (sender, outcome, epoch) => {
    try {
      const entries = await reviewHistory.save(sender, outcome);
      if (epoch === sessionEpoch.current) {
        historyRevision.current += 1;
        setHistoryEntries(entries);
      }
    } catch {
      if (epoch === sessionEpoch.current) setStatus('Your action completed, but it could not be saved to History.');
    }
  };

  const trashSenderMessages = async (entry) => {
    const result = await gmailApi.trashSenderMessages(entry.email);
    if (result.failed === 0) {
      setTimeout(async () => {
        const entries = await reviewHistory.remove(entry.email);
        historyRevision.current += 1;
        setHistoryEntries(entries);
      }, 1200);
    }
    return result;
  };

  const markManualUnsubscribe = async (entry) => {
    const url = entry.httpsUrl || entry.https;
    if (url) {
      await window.desktopAPI.openExternal(url);
    }
    await recordReview(entry, 'manual', sessionEpoch.current);
    setStatus(`Opened website for ${entry.from}.`);
  };

  useEffect(() => {
    if (!hasStarted) return;
    const controller = new AbortController();
    const checkAutoLogin = async () => {
      setLoading(true);
      try {
        const creds = await gmailApi.getStoredCredentials();
        if (creds && !controller.signal.aborted) {
          setIsAuthenticated(true);
          setAccountEmail(creds.user || '');
          await loadSenders();
        }
      } catch (err) {
        console.warn('Auto-login check failed:', err);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    checkAutoLogin();
    return () => {
      controller.abort();
      gmailApi.cancelActiveRequests();
    };
  }, [hasStarted, loadSenders]);

  const handleCancelMicrosoftLogin = () => {
    oauthAttemptId.current += 1;
    setOauthPending(false);
    setStatus('');
    gmailApi.cancelMicrosoftOAuth?.();
  };

  const handleLogin = async (credentials) => {
    if (!credentials) {
      setIsAuthenticated(false);
      return;
    }
    if (loginInFlight.current) return;
    if (oauthPending) {
      oauthAttemptId.current += 1;
      setOauthPending(false);
      gmailApi.cancelMicrosoftOAuth?.();
    }
    loginInFlight.current = true;
    setLoading(true);
    setStatus('');
    try {
      const creds = await gmailApi.authenticate(credentials);
      setIsAuthenticated(true);
      setAccountEmail(creds?.user || credentials?.user || '');
      await loadSenders();
    } catch (error) {
      console.error('Login failed:', error);
      setStatus("Sign in failed. Please check your App Password and try again.");
    } finally {
      loginInFlight.current = false;
      setLoading(false);
    }
  };

  const handleMicrosoftLogin = async (emailHint) => {
    if (loginInFlight.current) return;
    const attemptId = ++oauthAttemptId.current;
    setOauthPending(true);
    setStatus('');
    try {
      const creds = await gmailApi.loginWithMicrosoft(emailHint);
      if (attemptId !== oauthAttemptId.current) return;
      setOauthPending(false);
      setLoading(true);
      setIsAuthenticated(true);
      setAccountEmail(creds?.user || emailHint || '');
      await loadSenders();
    } catch (error) {
      if (attemptId !== oauthAttemptId.current) return;
      console.error('Microsoft login failed:', error);
      setOauthPending(false);
      if (!String(error?.message || '').toLowerCase().includes('cancelled')) {
        setStatus(error?.message || "Microsoft sign-in failed. Please try again.");
      }
    } finally {
      if (attemptId === oauthAttemptId.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => () => {
    Object.values(timers.current).forEach((review) => review.cancel());
  }, []);

  const handleLogout = async () => {
    try {
      sessionEpoch.current += 1;
      setActivePage('Home');
      setHistoryEntries([]);
      setHistoryLoading(true);
      setHistoryError('');
      setAccountEmail('');
      setProfileError('');
      loadInFlight.current = false;
      loginInFlight.current = false;

      Object.values(timers.current).forEach((review) => review.cancel());
      timers.current = {};
      setPending([]);

      setLoading(false);
      setLoadError('');
      setSenders([]);
      setSessionDecisions([]);
      setFailed([]);
      setIsAuthenticated(false);
      setStatus('Signed out.');

      await gmailApi.logout();
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const handleUnsubscribe = async (s) => {
    const epoch = sessionEpoch.current;
    let outcome = 'requested';
    try {
      const result = await gmailApi.unsubscribe(s);
      if (!result.ok) throw new Error(result.message || 'Unsubscribe failed');
      if (epoch !== sessionEpoch.current) return;
      setStatus(result.message || `Unsubscribe requested for ${s.from}`);
    } catch (err) {
      console.error(err);
      if (epoch !== sessionEpoch.current) return;
      
      outcome = 'failed';
      setStatus(`Could not unsubscribe from ${s.from}. Please check the History tab to manually unsubscribe.`);
    }
    if (epoch === sessionEpoch.current) await recordReview(s, outcome, epoch);
  };

  const handleKeep = async (sender) => {
    const epoch = sessionEpoch.current;
    try {
      await gmailApi.keepSender(sender);
      if (epoch !== sessionEpoch.current) return;
      setStatus(`Kept ${sender.from}`);
      await recordReview(sender, 'kept', epoch);
    } catch {
      if (epoch === sessionEpoch.current) setStatus(`Could not save ${sender.from} as kept. Please try again.`);
    }
  };

  const handleDecision = (sender, action) => {
    if (timers.current[sender.from]) return;
    setSessionDecisions((items) => [...items, { sender, action }]);
    setPending((items) => [...items, { ...sender, action }]);
    timers.current[sender.from] = deferReview(() => {
      delete timers.current[sender.from];
      setPending((items) => items.filter((item) => item.from !== sender.from));
      if (action === 'keep') handleKeep(sender);
      else handleUnsubscribe(sender);
    }, UNDO_MS);
  };

  const undoDecision = (sender) => {
    if (!timers.current[sender.from]?.cancel()) return;
    delete timers.current[sender.from];
    setPending((items) => items.filter((item) => item.from !== sender.from));
    setSessionDecisions((items) => items.filter((item) => item.sender.from !== sender.from));
    setSenders((items) => [sender, ...items.filter((item) => item.from !== sender.from)]);
    setStatus(`Undid ${sender.action === 'keep' ? 'Keep' : 'Unsubscribe'} for ${sender.from}`);
    setActivePage('Home');
  };

  const handleSettingsRetry = () => {
    setSettingsError('');
    setSettingsRetry((value) => value + 1);
  };

  const handleProfileRetry = () => {
    setProfileError('');
    setProfileRetry((value) => value + 1);
  };

  const handleHistoryRetry = () => {
    setHistoryLoading(true);
    setHistoryError('');
    setHistoryRetry((value) => value + 1);
  };

  const navigateHome = () => setActivePage('Home');

  if (!hasStarted) {
    return <Welcome onStart={() => setHasStarted(true)} />;
  }

  return (
    <div className="app-shell">
      <AppHeader
        authenticated={isAuthenticated}
        activePage={activePage}
        loading={loading}
        onRefresh={loadSenders}
        onLogout={handleLogout}
      />
      <main className="home-page" aria-label={activePage}>
        {activePage === 'Settings' && (
          <Settings
            settings={settings}
            ready={settingsReady}
            saving={settingsSaving}
            message={settingsMessage}
            error={settingsError}
            onChange={updateSettings}
            onRetry={handleSettingsRetry}
            authenticated={isAuthenticated}
            email={accountEmail}
            profileLoading={isAuthenticated && !accountEmail && !profileError}
            profileError={profileError}
            onProfileRetry={handleProfileRetry}
            onHome={navigateHome}
            onLogout={handleLogout}
            version={packageInfo.version}
          />
        )}
        {activePage === 'History' && (
          <History
            entries={historyEntries}
            loading={historyLoading}
            error={historyError}
            onRetry={handleHistoryRetry}
            onHome={navigateHome}
            authenticated={isAuthenticated}
            onTrashSender={trashSenderMessages}
            onMarkManual={markManualUnsubscribe}
            colorMode={settings.colorMode}
          />
        )}
        <div id="home" hidden={activePage !== 'Home'}>
          {!isAuthenticated ? (
            <LoginPanel
              loading={loading}
              oauthPending={oauthPending}
              status={status}
              onLogin={handleLogin}
              onMicrosoftLogin={handleMicrosoftLogin}
              onCancelMicrosoftLogin={handleCancelMicrosoftLogin}
            />
          ) : (
            <ReviewSession
              loading={loading}
              loadError={loadError}
              status={status}
              senders={senders}
              decisions={sessionDecisions}
              failed={failed}
              emailsPerSession={settings.emailsPerSession}
              swipePreference={settings.swipePreference}
              colorMode={settings.colorMode}
              onRetryLoad={loadSenders}
              onSignInAgain={handleLogout}
              onDecision={handleDecision}
            />
          )}
        </div>
      </main>
      {isAuthenticated && <UndoPopup pending={pending} onUndo={undoDecision} />}
      <BottomNav activePage={activePage} onNavigate={setActivePage} />
    </div>
  );
}