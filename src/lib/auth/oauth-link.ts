import type { AuthUser } from '@/lib/auth-models'

/**
 * Signing in with Google/GitHub when an account with the same email already exists: the provider vouches
 * for the address, so the two are linked.
 *
 * An account that never proved its email (signed up with a password, the link in the email never clicked)
 * may have been opened by someone else first, waiting for the real owner to arrive this way. Linking then
 * takes that password away and ends every session made with it, so only the provider's login opens it.
 */
export function linkingTakesOver(existing: Pick<AuthUser, 'emailVerified'>): boolean {
  return existing.emailVerified !== true
}

export function linkPatch(
  existing: Pick<AuthUser, 'emailVerified' | 'avatar'>,
  link: { provider: string; oauthId: string; avatar?: string; now: string; freshPasswordHash: string }
): Partial<AuthUser> {
  return {
    oauthProvider: link.provider,
    oauthId: link.oauthId,
    emailVerified: true,
    avatar: existing.avatar ?? link.avatar,
    lastLoginAt: link.now,
    updatedAt: link.now,
    ...(linkingTakesOver(existing) ? { passwordHash: link.freshPasswordHash } : {}),
  } as Partial<AuthUser>
}
