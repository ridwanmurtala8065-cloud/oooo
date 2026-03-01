
type Bucket = { ts: number[] };
const buckets = new Map<string, Bucket>();

const now = () => Date.now();

export const RateLimit = {
  // allow N actions per windowMs
  hit: (key: string, limit = 8, windowMs = 4000): boolean => {
    const t = now();
    const b = buckets.get(key) || { ts: [] };
    b.ts = b.ts.filter((x) => t - x < windowMs);
    if (b.ts.length >= limit) {
      buckets.set(key, b);
      return false;
    }
    b.ts.push(t);
    buckets.set(key, b);
    return true;
  },
};
