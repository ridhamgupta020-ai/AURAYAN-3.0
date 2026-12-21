export function getTrustedAppOrigin(
  currentOrigin: string | undefined,
  configuredAppUrl: string | undefined,
  production: boolean,
): string {
  const candidate = currentOrigin?.trim() || configuredAppUrl?.trim();
  if (!candidate) throw new Error('Application origin is unavailable.');

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error('Application origin must be a valid absolute URL.');
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('Application origin must use HTTP or HTTPS.');
  }
  if (production && ['localhost', '127.0.0.1', '::1'].includes(url.hostname)) {
    throw new Error('Production authentication cannot redirect to localhost.');
  }

  return url.origin;
}

export function getSafeAuthDestination(value: string | null): '/account' | '/reset-password' {
  return value === '/reset-password' ? '/reset-password' : '/account';
}

export function canAccessProtectedRoute(
  hasSession: boolean,
  role: string | null | undefined,
  adminOnly: boolean,
): boolean {
  if (!hasSession) return false;
  return !adminOnly || role === 'admin' || role === 'super_admin';
}

export function getOAuthCallbackErrorMessage(error: string, description = ''): string {
  if (error === 'access_denied') {
    return 'Google sign-in was cancelled. You can start a new sign-in request.';
  }
  if (/state|expired|bad_oauth_state/i.test(`${error} ${description}`)) {
    return 'This sign-in request expired or could not be verified. Start a fresh sign-in from the login page.';
  }
  return 'Supabase or Google rejected this sign-in request. Check the provider and redirect settings, then try again.';
}
