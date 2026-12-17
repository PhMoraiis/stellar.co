/**
 * Limite de taxa em memória, por chave (IP). Na Vercel cada instância tem a
 * própria memória, então a proteção é parcial (pendência registrada no spec).
 */
export function createRateLimiter(opts: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>()

  function prune(now: number) {
    for (const [key, times] of hits) {
      const alive = times.filter(t => now - t < opts.windowMs)
      if (alive.length === 0) hits.delete(key)
      else hits.set(key, alive)
    }
  }

  return {
    check(key: string, now: number): boolean {
      if (hits.size > 1000) prune(now)
      const recent = (hits.get(key) ?? []).filter(t => now - t < opts.windowMs)
      if (recent.length >= opts.limit) {
        hits.set(key, recent)
        return false
      }
      recent.push(now)
      hits.set(key, recent)
      return true
    },
  }
}
