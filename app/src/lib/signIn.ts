/** Plain words for a failed password sign-in. */
export function signInProblem(error: { message: string; status?: number; name?: string }): string {
  if (/invalid login/i.test(error.message)) return "That email and password don't match. Try again."
  if (error.status === 429) return 'Too many tries. Wait a few minutes and try again.'
  if (error.name === 'AuthRetryableFetchError' || /fetch|network|load failed/i.test(error.message))
    return "Can't reach the server. Check your connection and try again."
  return "Couldn't sign you in. Try again."
}
