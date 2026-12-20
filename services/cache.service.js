// ponytail: in-memory, per-process; expired entries only removed when read. Use Redis if multi-instance.
const cache = new Map();

const setCache = (key, value) => {
  cache.set(key, {
    value,
    expiresAt: Date.now() + Number(process.env.SUMMARY_CACHE_TTL_MS),
  });
};

const getValue = (key) => {
  const entry = cache.get(key);
  if (!entry) return undefined;

  if (entry.expiresAt < Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return entry.value;
};

module.exports = { setCache, getValue };
