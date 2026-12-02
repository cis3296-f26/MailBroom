import { Preferences } from '@capacitor/preferences';
import { getSenderIdentity } from './senderIdentity.js';

export function summarizeHistory(entries, filter = 'all') {
  const kept = entries.filter((entry) => entry.outcome === 'kept').length;
  return {
    reviewed: entries.length,
    kept,
    removed: entries.length - kept,
    entries: entries.filter((entry) => filter === 'all' || (filter === 'kept' ? entry.outcome === 'kept' : entry.outcome !== 'kept')),
  };
}

export function createReviewHistory(preferences = Preferences) {
  let writes = Promise.resolve();
  
  const read = async () => {
    const { value } = await preferences.get({ key: 'reviewHistory' });
    const entries = JSON.parse(value || '[]');
    if (!Array.isArray(entries)) throw new Error('Invalid review history');
    
    // Added 'failed' and 'manual' to the allowed list
    return entries.filter((entry) => 
      entry && 
      typeof entry.from === 'string' && 
      typeof entry.email === 'string' && 
      ['kept', 'requested', 'filtered', 'failed', 'manual'].includes(entry.outcome)
    );
  };

  return {
    read: () => writes.then(read),
    save(sender, outcome) {
      const task = writes.then(async () => {
        const email = getSenderIdentity(sender.from).email.toLowerCase();
        const entries = await read();
        const next = [
          { 
            email, 
            from: sender.from, 
            outcome, 
            reviewedAt: new Date().toISOString(),
            // Added the URLs so the History page can use them for the "Visit Site" button
            httpsUrl: sender.httpsUrl || sender.https,
            mailtoUrl: sender.mailtoUrl || sender.mailto
          },
          ...entries.filter((entry) => entry.email !== email),
        ];
        await preferences.set({ key: 'reviewHistory', value: JSON.stringify(next) });
        return next;
      });
      // A failed write must not block later decisions from being saved.
      writes = task.catch(() => {});
      return task;
    },
    remove(email) {
      const normalizedEmail = email.toLowerCase();
      const task = writes.then(async () => {
        const entries = await read();
        const next = entries.filter((entry) => entry.email.toLowerCase() !== normalizedEmail);
        if (next.length !== entries.length) {
          await preferences.set({ key: 'reviewHistory', value: JSON.stringify(next) });
        }
        return next;
      });
      writes = task.catch(() => {});
      return task;
    },
  };
}

export const reviewHistory = createReviewHistory();