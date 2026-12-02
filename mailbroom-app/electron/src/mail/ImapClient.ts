import { ImapFlow, MailboxLockObject } from 'imapflow';
import { ProviderConfig } from './types';
import { resolveProvider, DEFAULT_PROVIDER } from './emailProviders';

export class ImapClient {
  private config: ProviderConfig;
  private client: ImapFlow;
  private lock: MailboxLockObject | null = null;
  

  /**
   * Initializes the IMAP client with connection credentials.
   * @param config The provider configuration and user credentials
   */
  constructor(config: ProviderConfig) {
    this.config = config;
    const provider = resolveProvider(config.user);
    const host = config.host || provider?.imap.host || DEFAULT_PROVIDER.imap.host;
    const port = config.port || provider?.imap.port || DEFAULT_PROVIDER.imap.port;
    const defaultSecure = port === 993 ? true : (provider?.imap.secure ?? (port === 993));
    const secure = port === 993 ? true : (config.secure !== undefined ? config.secure : defaultSecure);
    const authConfig = config.accessToken 
                        ? { user: config.user, accessToken: config.accessToken } 
                        : { user: config.user, pass: config.pass! };

    this.client = new ImapFlow({
      host: host,
      port: port,
      secure: secure,
      auth: authConfig,
      logger: false // Set to true for network debugging if needed
    });
  }

  /**
   * Helper method to inspect client options (useful for testing and diagnostics).
   */
  getClientOptions(): any {
    return (this.client as any).options;
  }

  /**
   * Opens the TCP connection and authenticates.
   */
  async connect(): Promise<void> {
    await this.client.connect();
    this.lock = await this.client.getMailboxLock('INBOX'); // Lock for sequential fetches
  }

  /**
   * Fetches headers and metadata for a range of emails.
   * If range is '1:*' and mailbox has many emails, fetches the most recent slice.
   * @param range Sequence range (defaults to recent window)
   * @param headers Array of headers to fetch (e.g., ['list-unsubscribe', 'list-unsubscribe-post'])
   * @param scanLimit Maximum number of recent emails to scan (defaults to 300)
   * @returns Raw envelope and header data from ImapFlow
   */
  async fetchHeaders(
    range: string = '1:*', 
    headers: string[] = ['list-unsubscribe', 'list-unsubscribe-post'],
    scanLimit: number = 300 // Added scanLimit parameter
  ): Promise<any[]> {
    const messages = [];
    
    let targetRange = range;
    // If range is '1:*', prefer targeting the latest {scanLimit} emails to avoid scanning thousands of historical emails
    const mailboxExists = (this.client.mailbox as any)?.exists;
    if (range === '1:*' && typeof mailboxExists === 'number' && mailboxExists > scanLimit) {
      targetRange = `${Math.max(1, mailboxExists - scanLimit)}:*`;
    }

    const fetchOptions = {
      envelope: true,
      flags: true,
      internalDate: true,
      headers: headers
    };

    for await (const message of this.client.fetch(targetRange, fetchOptions)) {
      messages.push(message);
    }

    return messages;
  }

  /**
   * Moves all inbox emails from a sender into the account's Trash mailbox.
   * @param senderEmail Sender address to match
   * @returns Number of messages moved
   */
  async deleteMessagesBySender(senderEmail: string): Promise<number> {
    if (!this.lock) throw new Error('Mailbox is not locked.');

    const uids = await this.client.search({ from: senderEmail }, { uid: true });

    if (uids === false || uids === undefined) {
      throw new Error('Could not search inbox messages.');
    }
    if (uids.length === 0) return 0;

    const mailboxes = await this.client.list();
    const trashMailbox = mailboxes.find((mailbox) => mailbox.specialUse === '\\Trash');
    if (!trashMailbox) {
      throw new Error('Could not find the Trash mailbox for this account.');
    }

    const result = await this.client.messageMove(uids, trashMailbox.path, { uid: true });
    if (!result) {
      throw new Error('Could not move messages to Trash.');
    }

    return uids.length;
  }

  /**
   * Releases locks and gracefully closes the connection.
   */
  async disconnect(): Promise<void> {
    if (this.lock) {
      this.lock.release();
      this.lock = null;
    }
    await this.client.logout();
  }
}