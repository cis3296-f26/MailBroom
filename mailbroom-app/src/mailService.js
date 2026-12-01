import {
  isAlreadyUnsubscribed,
  isAlreadyKept,
  saveUnsubscribedEmail,
  removeUnsubscribedEmail,
  saveKeptEmail,
} from './storage.js';

function cleanSenderEmail(from = '') {
  return from.match(/<([^>]+)>/)?.[1] || from;
}

export class MailService {
  #credentials = null;
  #controller = null;

  beginLoading() {
    this.cancelActiveRequests();
    this.#controller = new AbortController();
    return this.#controller.signal;
  }

  cancelActiveRequests() {
    if (this.#controller) {
      this.#controller.abort();
      this.#controller = null;
    }
  }

  get isActive() {
    return !!this.#controller && !this.#controller.signal.aborted;
  }

  isCancelled(err) {
    return err?.name === 'AbortError' || (this.#controller ? this.#controller.signal.aborted : false);
  }

  async authenticate(credentials) {
    if (!window.desktopAPI) throw new Error('Desktop API not available');
    if (!credentials || !credentials.user || !credentials.pass) {
      throw new Error('Please enter both your email and your 16-character App Password.');
    }

    // Clean user input
    const cleanCreds = {
      user: credentials.user.trim(),
      pass: credentials.pass.trim().replace(/\s+/g, ''), // Strip any spaces from the 16-char password
      host: credentials.host?.trim() || undefined,
      port: credentials.port ? Number(credentials.port) : undefined,
      smtpHost: credentials.smtpHost?.trim() || undefined,
      smtpPort: credentials.smtpPort ? Number(credentials.smtpPort) : undefined,
      secure: credentials.secure !== undefined ? Boolean(credentials.secure) : undefined,
    };

    // Verify credentials against the IMAP server
    const verifyRes = await window.desktopAPI.verifyCredentials(cleanCreds);
    if (!verifyRes.success) {
      throw new Error(verifyRes.error || 'Connection failed. Please check your email and App Password.');
    }

    // Save encrypted credentials to safeStorage
    await window.desktopAPI.saveCredentials(cleanCreds);
    this.#credentials = cleanCreds;
    return this.#credentials;
  }

  async loginWithMicrosoft(loginHint) {
    if (!window.desktopAPI?.startMicrosoftOAuth) {
      throw new Error('Microsoft OAuth is not supported on this platform.');
    }

    const res = await window.desktopAPI.startMicrosoftOAuth(loginHint?.trim() || undefined);
    if (!res?.success || !res.data) {
      throw new Error(res?.error || 'Microsoft authentication failed.');
    }

    this.#credentials = res.data;
    return this.#credentials;
  }

  async cancelMicrosoftOAuth() {
    if (window.desktopAPI?.cancelMicrosoftOAuth) {
      await window.desktopAPI.cancelMicrosoftOAuth();
    }
  }

  async getStoredCredentials() {
    if (!window.desktopAPI) return null;
    if (this.#credentials) return this.#credentials;

    try {
      const res = await window.desktopAPI.getStoredCredentials();
      if (res?.success && res.data) {
        this.#credentials = res.data;
        return this.#credentials;
      }
    } catch (err) {
      console.warn('Failed to load stored credentials:', err);
    }
    return null;
  }

  async logout() {
    this.cancelActiveRequests();
    this.#credentials = null;
    if (window.desktopAPI?.logout) {
      await window.desktopAPI.logout();
    }
  }

  get isAuthenticated() {
    return !!this.#credentials;
  }

  getUserEmail() {
    return this.#credentials?.user || '';
  }

  async getProfile() {
    const creds = await this.getStoredCredentials();
    return { emailAddress: creds?.user || this.getUserEmail() || '' };
  }

  getToken() {
    return this.#credentials?.accessToken || this.#credentials?.pass || null;
  }

  async loadSenders(limit = 50) {
    this.beginLoading();

    const creds = await this.getStoredCredentials();
    if (!creds) {
      throw new Error('Please sign in to access your inbox.');
    }

    const res = await window.desktopAPI.fetchEmails(creds, limit);
    if (!res.success) {
      if (creds.authType === 'oauth') {
        throw new Error(
          'Could not access your Outlook inbox over IMAP. Try signing into outlook.live.com and ensure IMAP access is enabled in Settings > Mail > Sync email (for school/work accounts, IMAP must be allowed by your IT admin).'
        );
      }
      throw new Error(res.error || 'Failed to fetch emails.');
    }

    if (!this.isActive) return [];

    const candidates = res.data || [];
    const userEmail = this.#credentials?.user || creds.user;

    // Filter out senders that have already been unsubscribed or kept
    const filtered = [];
    for (const s of candidates) {
      if (!this.isActive) return [];
      const cleanEmail = cleanSenderEmail(s.from || s.email);
      if (!(await isAlreadyUnsubscribed(userEmail, cleanEmail)) && !(await isAlreadyKept(userEmail, cleanEmail))) {
        filtered.push(s);
      }
    }

    return filtered;
  }

  async unsubscribe(sender) {
    if (!sender) throw new Error('No sender provided');
    const creds = await this.getStoredCredentials();
    if (!creds) throw new Error('Not signed in');

    const cleanEmail = cleanSenderEmail(sender.from || sender.email);

    const res = await window.desktopAPI.sendUnsubscribe(creds, sender);
    if (!res.success) {
      throw new Error(res.error || 'Failed to process unsubscribe');
    }

    await saveUnsubscribedEmail(creds.user, cleanEmail);

    return {
      ok: true,
      message: res.message || `Unsubscribed from ${sender.name || sender.from}`,
    };
  }

  async markUnsubscribed(senderOrEmail) {
    const creds = await this.getStoredCredentials();
    if (!creds) return;
    const email = typeof senderOrEmail === 'string'
      ? cleanSenderEmail(senderOrEmail)
      : cleanSenderEmail(senderOrEmail?.from || senderOrEmail?.email || '');
    await saveUnsubscribedEmail(creds.user, email);
  }

  async cancelUnsubscribe(senderOrEmail) {
    const creds = await this.getStoredCredentials();
    if (!creds) return;
    const email = typeof senderOrEmail === 'string'
      ? cleanSenderEmail(senderOrEmail)
      : cleanSenderEmail(senderOrEmail?.from || senderOrEmail?.email || '');
    await removeUnsubscribedEmail(creds.user, email);
  }

  async keepSender(senderOrEmail) {
    const creds = await this.getStoredCredentials();
    if (!creds) return;
    const email = typeof senderOrEmail === 'string'
      ? cleanSenderEmail(senderOrEmail)
      : cleanSenderEmail(senderOrEmail?.from || senderOrEmail?.email || '');
    await saveKeptEmail(creds.user, email);
  }

  async trashSenderMessages(senderEmail) {
    if (!/^[^@\s<>]+@[^@\s<>]+$/.test(senderEmail)) {
      throw new Error('A valid sender email address is required.');
    }
    
    const creds = await this.getStoredCredentials();
    if (!creds) throw new Error('Not signed in');

    const res = await window.desktopAPI.deleteMessages(creds, cleanSenderEmail(senderEmail));
    
    if (!res.success) throw new Error(res.error || 'Failed to delete messages');

    return {
      found: res.count,
      trashed: res.count,
      failed: 0
    };
  }
}

export const mailService = new MailService();
export const gmailApi = mailService; // Backward-compatible alias for existing imports