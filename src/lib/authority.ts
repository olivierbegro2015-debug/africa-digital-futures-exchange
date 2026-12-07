// Pure stats for the tax-office desk (tested in src/test/authority.test.ts).
type R = { status: string; created_at: string; authority_decided_at: string | null; authority_note: string | null };
export function authorityStats(rows: R[]) {
  const toProcess = rows.filter((r) => ["SUBMITTED", "ACKNOWLEDGED", "UNDER_AUTHORITY_REVIEW"].includes(r.status)).length;
  const issued = rows.filter((r) => ["OFFICIALLY_APPROVED", "DELIVERED"].includes(r.status)).length;
  const infoRequested = rows.filter((r) => r.status === "DATA_REQUIRED" && r.authority_note).length;
  const decided = rows.filter((r) => r.authority_decided_at);
  const avgDays = decided.length ? Math.round((decided.reduce((a, r) => a + (new Date(r.authority_decided_at!).getTime() - new Date(r.created_at).getTime()), 0) / decided.length / 86_400_000) * 10) / 10 : null;
  return { toProcess, issued, infoRequested, avgDays };
}
