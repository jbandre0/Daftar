import { describe, expect, it } from 'vitest'
import { signInProblem } from './signIn'

describe('signInProblem', () => {
  it('names a wrong password', () => expect(signInProblem({ message: 'Invalid login credentials', status: 400 })).toMatch(/don't match/))
  it('names rate limiting', () => expect(signInProblem({ message: 'x', status: 429 })).toMatch(/Too many/))
  it('names being offline', () => expect(signInProblem({ message: 'Failed to fetch', name: 'AuthRetryableFetchError' })).toMatch(/reach the server/))
  it('does not leak other server text', () => expect(signInProblem({ message: 'Database error', status: 500 })).toBe("Couldn't sign you in. Try again."))
})
