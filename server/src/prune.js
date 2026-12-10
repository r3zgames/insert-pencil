// Retention, as the privacy page at no2arca.de/privacy/ says: play records are kept 24 months, then deleted.
// Scores stay on the boards. Runs with the Worker's cron; the day column is a plain YYYY-MM-DD, so the cut is a string compare.
export function playsCutoff(now = Date.now()) {
  const d = new Date(now); d.setUTCMonth(d.getUTCMonth() - 24);
  return d.toISOString().slice(0, 10);
}
export async function prune(env, now = Date.now()) {
  const res = await env.DB.prepare('DELETE FROM plays WHERE day < ?1').bind(playsCutoff(now)).run();
  // The rate table's keys (hashed IP addresses among them) are only needed for the current window and the one before it.
  const w = Number(env.RATE_WINDOW) > 0 ? Number(env.RATE_WINDOW) : 3600;
  const old = await env.DB.prepare('DELETE FROM rate WHERE window < ?1').bind(Math.floor(now / 1000 / w) - 1).run();
  return { prunedPlays: res?.meta?.changes || 0, prunedRate: old?.meta?.changes || 0 };
}
