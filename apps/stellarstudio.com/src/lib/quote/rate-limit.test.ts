import { describe, expect, it } from 'vitest'
import { createRateLimiter } from '@/lib/quote/rate-limit'

describe('createRateLimiter', () => {
  it('allows up to the limit per key within the window', () => {
    const limiter = createRateLimiter({ limit: 5, windowMs: 10_000 })
    for (let i = 0; i < 5; i++) expect(limiter.check('1.1.1.1', 1000 + i)).toBe(true)
    expect(limiter.check('1.1.1.1', 1010)).toBe(false)
  })

  it('allows again once the window has passed', () => {
    const limiter = createRateLimiter({ limit: 5, windowMs: 10_000 })
    for (let i = 0; i < 5; i++) limiter.check('1.1.1.1', 1000)
    expect(limiter.check('1.1.1.1', 1000)).toBe(false)
    expect(limiter.check('1.1.1.1', 11_000)).toBe(true)
  })

  it('tracks each key independently', () => {
    const limiter = createRateLimiter({ limit: 5, windowMs: 10_000 })
    for (let i = 0; i < 5; i++) limiter.check('1.1.1.1', 1000)
    expect(limiter.check('1.1.1.1', 1000)).toBe(false)
    expect(limiter.check('2.2.2.2', 1000)).toBe(true)
  })
})
