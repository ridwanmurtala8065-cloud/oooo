export const ADMIN_IDS: number[] = (process.env.ADMIN_IDS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => Number(s))
  .filter((n) => Number.isFinite(n));

export const isAdmin = (userId?: number | null) => {
  if (!userId) return false;
  if (ADMIN_IDS.length === 0) return false;
  return ADMIN_IDS.includes(userId);
};
