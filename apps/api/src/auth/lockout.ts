export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;

/** Call after a failed login with the new failed-attempt count. */
export function nextLockState(failedAttempts: number, now: Date) {
  if (failedAttempts >= MAX_ATTEMPTS) {
    return { failedAttempts: 0, lockedUntil: new Date(now.getTime() + LOCK_MINUTES * 60_000) };
  }
  return { failedAttempts, lockedUntil: null as Date | null };
}
