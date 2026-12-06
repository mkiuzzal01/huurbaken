export const REFRESH_TOKEN_COOKIE_NAME = 'huurbaken_refresh_token';

/**
 * Parses duration strings such as "15m", "7d", "12h", or "60s" into milliseconds.
 */
export function parseDurationToMs(duration: string): number {
  const match = /^(\d+)([smhd])$/.exec(duration.trim());
  if (!match) {
    const numeric = Number(duration);
    if (!Number.isNaN(numeric) && numeric > 0) {
      return numeric * 1000;
    }
    throw new Error(`Invalid duration format: ${duration}`);
  }

  const value = parseInt(match[1], 10);
  const unit = match[2];

  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
}
