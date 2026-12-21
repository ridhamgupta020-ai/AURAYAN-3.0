import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canAccessProtectedRoute,
  getOAuthCallbackErrorMessage,
  getSafeAuthDestination,
  getTrustedAppOrigin,
} from './authUrl';
import { exchangeOAuthCodeOnce } from './authCallback';

test('uses the actual Vite development origin, including port 3000', () => {
  assert.equal(
    getTrustedAppOrigin('http://localhost:3000', 'https://aurayan.example', false),
    'http://localhost:3000',
  );
});

test('production callback follows the active Vercel origin and ignores local app URL', () => {
  assert.equal(
    getTrustedAppOrigin('https://aurayan.vercel.app', 'http://localhost:3000', true),
    'https://aurayan.vercel.app',
  );
  assert.throws(() => getTrustedAppOrigin('http://localhost:3000', undefined, true), /cannot redirect to localhost/);
});

test('auth callback destinations are restricted to known internal pages', () => {
  assert.equal(getSafeAuthDestination('/reset-password'), '/reset-password');
  assert.equal(getSafeAuthDestination('https://attacker.invalid'), '/account');
});

test('expired OAuth state offers a fresh login without bypassing validation', () => {
  assert.match(getOAuthCallbackErrorMessage('bad_oauth_state'), /expired or could not be verified/);
  assert.match(getOAuthCallbackErrorMessage('access_denied'), /cancelled/);
});

test('protected routes deny anonymous users and non-admin users on admin pages', () => {
  assert.equal(canAccessProtectedRoute(false, null, false), false);
  assert.equal(canAccessProtectedRoute(true, 'customer', false), true);
  assert.equal(canAccessProtectedRoute(true, 'customer', true), false);
  assert.equal(canAccessProtectedRoute(true, 'admin', true), true);
});

test('repeated callback effects exchange one PKCE code only once', async () => {
  let calls = 0;
  const exchange = async (code: string) => {
    calls += 1;
    return { code };
  };
  const first = exchangeOAuthCodeOnce('test-pkce-code', exchange);
  const second = exchangeOAuthCodeOnce('test-pkce-code', exchange);
  assert.strictEqual(first, second);
  assert.deepEqual(await first, { code: 'test-pkce-code' });
  assert.equal(calls, 1);
});
