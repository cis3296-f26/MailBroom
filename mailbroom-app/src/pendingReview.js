// Both review actions wait before changing saved decisions or contacting the mail server.
export function deferReview(commit, delay, clock = globalThis) {
  let pending = true;
  const timer = clock.setTimeout(() => {
    if (!pending) return;
    pending = false;
    commit();
  }, delay);
  return {
    cancel() {
      if (!pending) return false;
      pending = false;
      clock.clearTimeout(timer);
      return true;
    },
  };
}
