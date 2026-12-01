import * as http from 'http';
import * as crypto from 'crypto';
import { shell } from 'electron';

export interface MicrosoftTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; //(ms)
  userEmail?: string;
}

export interface MicrosoftOAuthConfig {
  clientId: string;
  tenant?: string;
}

function base64URLEncode(buffer: Buffer): string {
  return buffer.toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function generatePKCE(): { verifier: string; challenge: string } {
  const verifier = base64URLEncode(crypto.randomBytes(32));
  const challenge = base64URLEncode(crypto.createHash('sha256').update(verifier).digest());
  return { verifier, challenge };
}

export class MicrosoftOAuth {
  private clientID: string;
  private tenant: string;
  private activeCancel: (() => void) | null = null;

  private readonly scopes = [
    'openid',
    'email',
    'offline_access',
    'https://outlook.office.com/IMAP.AccessAsUser.All',
    'https://outlook.office.com/SMTP.Send',
  ].join(' ');

  constructor(config?: Partial<MicrosoftOAuthConfig>) {
    this.clientID = config?.clientId || 'e22456b4-f669-4cd3-b920-d351413b84eb';
    this.tenant = config?.tenant || 'common';
  }

  private get authEndpoint(): string {
    return `https://login.microsoftonline.com/${this.tenant}/oauth2/v2.0/authorize`;
  }

  private get tokenEndpoint(): string {
    return `https://login.microsoftonline.com/${this.tenant}/oauth2/v2.0/token`;
  }

  /**
   * Cancels any in-progress browser OAuth flow and closes the loopback server.
   */
  cancel(): void {
    if (this.activeCancel) {
      this.activeCancel();
      this.activeCancel = null;
    }
  }

  /**
  * Starts the OAuth PKCE flow: opens system browser, waits for callback, returns tokens.
  */
  async authenticate(loginHint?: string): Promise<MicrosoftTokens> {
    // Abort any previous pending sign-in before starting a new one
    this.cancel();

    const { verifier, challenge } = generatePKCE();

    //Start HTTP server on loopback
    const server = http.createServer();
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));

    const address = server.address() as { port: number };
    const redirectUri = `http://localhost:${address.port}`;

    //Set 3min timeout for user to complete authentication
    return new Promise<MicrosoftTokens>((resolve, reject) => {
      let settled = false;

      const cleanup = () => {
        clearTimeout(timeout);
        server.close();
        if (typeof (server as any).closeAllConnections === 'function') {
          (server as any).closeAllConnections();
        }
        if (this.activeCancel === cancelCurrent) {
          this.activeCancel = null;
        }
      };

      const cancelCurrent = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Microsoft sign-in cancelled.'));
      };

      this.activeCancel = cancelCurrent;

      const timeout = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Authentication timed out.'));
      }, 180000);

      //Handle microsoft redirect
      server.on('request', async (req, res) => {
        if (settled) return;
        try {
          const reqUrl = new URL(req.url || '/', `http://localhost:${address.port}`);
          const authCode = reqUrl.searchParams.get('code');
          const authError = reqUrl.searchParams.get('error_description') || reqUrl.searchParams.get('error');

          if (authError) {
            settled = true;
            res.writeHead(400, { 'Content-Type': 'text/html' });
            res.end('<h3>Sign in failed</h3><p>You can close this tab and return to MailBroom.</p>');
            cleanup();
            return reject(new Error(authError));
          }

          if (authCode) {
            settled = true;
            // Render success page in the user's browser
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(`
              <html>
                <body style="font-family:sans-serif; text-align:center; padding:50px;">
                  <h2>Authentication Successful!</h2>
                  <p>You can close this tab and return to MailBroom.</p>
                </body>
              </html>
            `);

            cleanup();

            //Exchange for login tokens
            const tokens = await this.exchangeCodeForTokens(authCode, verifier, redirectUri, loginHint);
            return resolve(tokens);
          }
        } catch (err) {
          if (settled) return;
          settled = true;
          cleanup();
          reject(err);
        }
      });

      //Build auth URL and open browser
      const authParams = new URLSearchParams({
        client_id: this.clientID,
        response_type: 'code',
        redirect_uri: redirectUri,
        response_mode: 'query',
        scope: this.scopes,
        code_challenge: challenge,
        code_challenge_method: 'S256',
        prompt: 'select_account',
      });

      if (loginHint) {
        authParams.set('login_hint', loginHint);
      }

      shell.openExternal(`${this.authEndpoint}?${authParams.toString()}`);
    });
  }

  private async exchangeCodeForTokens(code: string, verifier: string, redirectUri: string, loginHint?: string): Promise<MicrosoftTokens> {
    const params = new URLSearchParams({
      client_id: this.clientID,
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
      scope: this.scopes,
    });

    const response = await fetch(this.tokenEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error_description || 'Failed to exchange token.');
    }

    let userEmail = loginHint;
    if (data.id_token) {
      try {
        const payload = JSON.parse(Buffer.from(data.id_token.split('.')[1], 'base64').toString('utf8'));
        userEmail = payload.preferred_username || payload.email || userEmail;
      } catch {}
    }

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: Date.now() + (data.expires_in * 1000),
      userEmail: userEmail,
    };
  }

  /**
   * Refreshes an expired access token using the stored refresh token.
   */
  async refreshTokens(refreshToken: string): Promise<MicrosoftTokens> {
    const params = new URLSearchParams({
      client_id: this.clientID,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      scope: this.scopes,
    });

    const response = await fetch(this.tokenEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error_description || 'Failed to refresh token.');
    }

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken, // Return new token if provided, otherwise keep the old one
      expiresAt: Date.now() + (data.expires_in * 1000),
    };
  }
}

