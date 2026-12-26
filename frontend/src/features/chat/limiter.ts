/**
 * Protects Sarvam credits. Counts live in memory, so they reset when the server
 * restarts and are not shared between several server instances.
 */
export function createLimiter(perMinute: number, perDay: number, now: () => number = Date.now) {
  let recent: number[] = [];
  let day = "";
  let today = 0;
  return function allow(): string | null {
    const time = now();
    const date = new Date(time).toISOString().slice(0, 10);
    if (date !== day) { day = date; today = 0; }
    recent = recent.filter((sent) => time - sent < 60_000);
    if (today >= perDay) return "Today's conversation limit is used up. Please come back tomorrow.";
    if (recent.length >= perMinute) return "Too many messages at once. Wait a minute and try again.";
    recent.push(time);
    today += 1;
    return null;
  };
}
