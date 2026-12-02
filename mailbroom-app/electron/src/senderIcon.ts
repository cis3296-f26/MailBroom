type IconResponse = {
  ok: boolean;
  headers: { get(name: string): string | null };
  arrayBuffer(): Promise<ArrayBuffer>;
};

// Missing favicons can return a decodable globe PNG with HTTP 404.
// Check status before handing bytes to <img>, which may still display that PNG.
export async function loadSenderIcon(
  iconUrl: string,
  fetchIcon: (url: string) => Promise<IconResponse>,
): Promise<string | null> {
  try {
    const url = new URL(iconUrl);
    if (url.protocol !== 'https:' || url.hostname !== 's2.googleusercontent.com'
      || url.pathname !== '/s2/favicons' || url.port || url.username || url.password) return null;
    const response = await fetchIcon(url.href);
    if (!response.ok || response.headers.get('content-type')?.split(';')[0].trim() !== 'image/png') return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || bytes.length > 256 * 1024) return null;
    return `data:image/png;base64,${bytes.toString('base64')}`;
  } catch {
    return null;
  }
}
