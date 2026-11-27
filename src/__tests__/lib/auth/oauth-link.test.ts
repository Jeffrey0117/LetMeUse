import { describe, it, expect } from 'vitest'
import { linkPatch, linkingTakesOver } from '@/lib/auth/oauth-link'

const link = { provider: 'google', oauthId: 'g-1', avatar: 'https://x/a.png', now: '2026-11-28T00:00:00.000Z', freshPasswordHash: 'FRESH' }

describe('linking a Google/GitHub sign-in to an account with the same email', () => {
  it('an account that never proved its email loses the password it was opened with', () => {
    // Someone registered the address first with their own password, waiting for the owner to arrive by Google.
    expect(linkingTakesOver({ emailVerified: false })).toBe(true)
    expect(linkingTakesOver({} as { emailVerified: boolean })).toBe(true)
    const patch = linkPatch({ emailVerified: false, avatar: undefined }, link)
    expect(patch.passwordHash).toBe('FRESH')
    expect(patch.emailVerified).toBe(true)
    expect(patch.oauthProvider).toBe('google')
  })

  it("a proven account keeps its owner's password", () => {
    expect(linkingTakesOver({ emailVerified: true })).toBe(false)
    const patch = linkPatch({ emailVerified: true, avatar: 'https://x/own.png' }, link)
    expect('passwordHash' in patch).toBe(false)
    expect(patch.avatar).toBe('https://x/own.png')
  })
})
