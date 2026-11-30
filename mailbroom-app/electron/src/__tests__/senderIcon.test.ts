import { loadSenderIcon } from '../senderIcon';

const url = 'https://s2.googleusercontent.com/s2/favicons?domain_url=https%3A%2F%2Fexample.com&alt=404&sz=64';
const imageBytes = new Uint8Array([137, 80, 78, 71]).buffer;
const response = (ok: boolean, type = 'image/png') => ({
  ok,
  headers: { get: () => type },
  arrayBuffer: jest.fn(async () => imageBytes),
});

test('rejects a missing-icon globe even when its response contains a valid PNG', async () => {
  const missing = response(false);
  expect(await loadSenderIcon(url, async () => missing)).toBeNull();
  expect(missing.arrayBuffer).not.toHaveBeenCalled();
});

test('preserves a successful company icon', async () => {
  expect(await loadSenderIcon(url, async () => response(true))).toBe('data:image/png;base64,iVBORw==');
});

test('does not load arbitrary URLs through the desktop bridge', async () => {
  const fetchIcon = jest.fn(async () => response(true));
  for (const invalid of ['http://localhost/private', 'https://example.com/icon.png', 'invalid']) {
    expect(await loadSenderIcon(invalid, fetchIcon)).toBeNull();
  }
  expect(fetchIcon).not.toHaveBeenCalled();
});

test('missing, non-image and failed requests use the fallback', async () => {
  expect(await loadSenderIcon(url, async () => response(true, 'text/html'))).toBeNull();
  expect(await loadSenderIcon(url, async () => { throw new Error('Offline'); })).toBeNull();
});
