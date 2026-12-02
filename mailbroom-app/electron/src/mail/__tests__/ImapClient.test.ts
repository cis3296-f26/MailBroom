import { ImapFlow } from 'imapflow';
import { ImapClient } from '../ImapClient';

jest.mock('imapflow', () => ({
  ImapFlow: jest.fn(),
}));

const mockImapFlow = jest.mocked(ImapFlow);
const mockClient = {
  connect: jest.fn(),
  getMailboxLock: jest.fn(),
  list: jest.fn(),
  search: jest.fn(),
  messageMove: jest.fn(),
  messageDelete: jest.fn(),
  logout: jest.fn(),
};

const trashMailbox = {
  path: '[Gmail]/Trash',
  delimiter: '/',
  flags: new Set<string>(),
  specialUse: '\\Trash',
};

describe('ImapClient.deleteMessagesBySender', () => {
  let client: ImapClient;

  beforeEach(async () => {
    jest.clearAllMocks();
    mockImapFlow.mockImplementation(() => mockClient as unknown as ImapFlow);
    mockClient.connect.mockResolvedValue(undefined);
    mockClient.getMailboxLock.mockResolvedValue({ release: jest.fn() });
    mockClient.list.mockResolvedValue([trashMailbox]);
    mockClient.search.mockResolvedValue([42, 43]);
    mockClient.messageMove.mockResolvedValue({ uidMap: new Map() });
    client = new ImapClient({ user: 'user@gmail.com', pass: 'password' });
    await client.connect();
  });

  afterEach(async () => {
    await client.disconnect();
  });

  test('moves matching inbox UIDs into the mailbox marked as Trash', async () => {
    const count = await client.deleteMessagesBySender('offers@example.com');

    expect(count).toBe(2);
    expect(mockClient.search).toHaveBeenCalledWith(
      { from: 'offers@example.com' },
      { uid: true },
    );
    expect(mockClient.messageMove).toHaveBeenCalledWith(
      [42, 43],
      '[Gmail]/Trash',
      { uid: true },
    );
    expect(mockClient.messageDelete).not.toHaveBeenCalled();
  });

  test('returns zero without looking up Trash when no messages match', async () => {
    mockClient.search.mockResolvedValue([]);

    await expect(client.deleteMessagesBySender('offers@example.com')).resolves.toBe(0);

    expect(mockClient.list).not.toHaveBeenCalled();
    expect(mockClient.messageMove).not.toHaveBeenCalled();
  });

  test('reports an error rather than deleting if no Trash mailbox is found', async () => {
    mockClient.list.mockResolvedValue([]);

    await expect(client.deleteMessagesBySender('offers@example.com'))
      .rejects.toThrow('Could not find the Trash mailbox for this account.');

    expect(mockClient.messageMove).not.toHaveBeenCalled();
  });
});
