import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getOAuthCallbackUrl, isSupabaseConfigured, supabase } from '../lib/supabase';
import { useAurayanStore } from '../store/useAurayanStore';
import { authLoginSchema, authRegisterSchema } from '../utils/validation';

function PreviewNotice() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="border aurayan-hairline-gold bg-[#14110a] px-4 py-3 text-xs leading-relaxed text-[#D4AF37]">
      Supabase environment variables are not configured in this preview. Authentication uses a transparent local preview session stored in your browser.
    </div>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const signInPreview = useAurayanStore((s) => s.signInPreview);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = authLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid credentials.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error: authErr } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (authErr) throw authErr;
        signInPreview(
          data.user?.email ?? parsed.data.email,
          String(data.user?.user_metadata?.full_name ?? parsed.data.email.split('@')[0]),
          'customer',
        );
      } else {
        const isDemoAdmin = parsed.data.email.toLowerCase().includes('admin');
        signInPreview(
          parsed.data.email,
          parsed.data.email.split('@')[0],
          isDemoAdmin ? 'admin' : 'customer',
        );
      }
      navigate('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleOAuth = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setError('Google OAuth requires VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY plus Google provider configuration in Supabase.');
      return;
    }
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: getOAuthCallbackUrl() },
    });
    if (oauthErr) setError(oauthErr.message);
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16 sm:py-24 space-y-6">
      <div className="space-y-2 text-center">
        <p className="text-xs text-[#D4AF37]">Member Access</p>
        <h1 className="font-display text-4xl text-[#F5F1E8]">Sign In</h1>
      </div>
      <PreviewNotice />
      <form onSubmit={handleLogin} className="border aurayan-hairline bg-[#0E0E0D] p-7 space-y-4">
        {error && <p className="text-xs text-[#e37d8e]">{error}</p>}
        <div>
          <label htmlFor="login-email" className="block text-xs text-[#B5AEA0] mb-1.5">Email</label>
          <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
        </div>
        <div>
          <label htmlFor="login-password" className="block text-xs text-[#B5AEA0] mb-1.5">Password</label>
          <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
        </div>
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs text-[#B5AEA0] hover:text-[#D4AF37]">Forgot password?</Link>
        </div>
        <button type="submit" disabled={busy} className="h-11 w-full bg-[#D4AF37] text-xs font-semibold text-[#080808] hover:bg-[#E2C567] disabled:opacity-50 transition-colors cursor-pointer">
          {busy ? 'Signing in...' : 'Sign In'}
        </button>
        <button type="button" onClick={handleGoogleOAuth} className="h-11 w-full border aurayan-hairline text-xs text-[#F5F1E8] hover:border-[#D4AF37] transition-colors cursor-pointer">
          Continue with Google (Supabase OAuth)
        </button>
        <p className="text-center text-xs text-[#8B8477] pt-2">
          New to AURAYAN? <Link to="/register" className="text-[#D4AF37] hover:underline">Create an account</Link>
        </p>
      </form>
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const signInPreview = useAurayanStore((s) => s.signInPreview);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = authRegisterSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please review your entries.');
      return;
    }
    setError(null);
    if (isSupabaseConfigured && supabase) {
      const { error: regErr } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: { data: { full_name: parsed.data.fullName } },
      });
      if (regErr) {
        setError(regErr.message);
        return;
      }
      setDone(true);
    } else {
      signInPreview(parsed.data.email, parsed.data.fullName, 'customer');
      navigate('/account');
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16 sm:py-24 space-y-6">
      <div className="space-y-2 text-center">
        <p className="text-xs text-[#D4AF37]">Create Account</p>
        <h1 className="font-display text-4xl text-[#F5F1E8]">Register</h1>
      </div>
      <PreviewNotice />
      <form onSubmit={handleSubmit} className="border aurayan-hairline bg-[#0E0E0D] p-7 space-y-4">
        {done && (
          <p className="text-xs text-[#D4AF37]">
            Verification email dispatched. Confirm your inbox before signing in.
          </p>
        )}
        {error && <p className="text-xs text-[#e37d8e]">{error}</p>}
        <div>
          <label htmlFor="reg-name" className="block text-xs text-[#B5AEA0] mb-1.5">Full name</label>
          <input id="reg-name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
        </div>
        <div>
          <label htmlFor="reg-email" className="block text-xs text-[#B5AEA0] mb-1.5">Email</label>
          <input id="reg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
        </div>
        <div>
          <label htmlFor="reg-password" className="block text-xs text-[#B5AEA0] mb-1.5">Password</label>
          <input id="reg-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
        </div>
        <button type="submit" className="h-11 w-full bg-[#D4AF37] text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors cursor-pointer">
          Create Account
        </button>
        <p className="text-center text-xs text-[#8B8477] pt-2">
          Already registered? <Link to="/login" className="text-[#D4AF37] hover:underline">Sign In</Link>
        </p>
      </form>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setStatus('Please enter a valid email address.');
      return;
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setStatus(error ? error.message : 'Password recovery instructions sent to your email.');
    } else {
      setStatus('Recovery email dispatch requires connected Supabase credentials.');
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16 sm:py-24 space-y-6">
      <div className="space-y-2 text-center">
        <p className="text-xs text-[#D4AF37]">Account Recovery</p>
        <h1 className="font-display text-4xl text-[#F5F1E8]">Forgot Password</h1>
      </div>
      <form onSubmit={handleSubmit} className="border aurayan-hairline bg-[#0E0E0D] p-7 space-y-4">
        <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
        <button type="submit" className="h-11 w-full bg-[#D4AF37] text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors cursor-pointer">
          Send Recovery Link
        </button>
        {status && <p className="text-xs text-[#D4AF37]">{status}</p>}
      </form>
    </div>
  );
}

export function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setStatus('Use at least 8 characters.');
      return;
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password });
      setStatus(error ? error.message : 'Password updated. You may now sign in.');
    } else {
      setStatus('Password reset completes automatically once Supabase Auth is configured.');
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16 sm:py-24 space-y-6">
      <div className="space-y-2 text-center">
        <p className="text-xs text-[#D4AF37]">Security</p>
        <h1 className="font-display text-4xl text-[#F5F1E8]">Reset Password</h1>
      </div>
      <form onSubmit={handleSubmit} className="border aurayan-hairline bg-[#0E0E0D] p-7 space-y-4">
        <input type="password" required placeholder="New password (8+ chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
        <button type="submit" className="h-11 w-full bg-[#D4AF37] text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors cursor-pointer">
          Update Password
        </button>
        {status && <p className="text-xs text-[#D4AF37]">{status}</p>}
      </form>
    </div>
  );
}

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const signInPreview = useAurayanStore((s) => s.signInPreview);
  const [message, setMessage] = useState('Completing authentication...');

  useEffect(() => {
    let active = true;
    const finish = async () => {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.getSession();
        if (!active) return;
        if (error || !data.session?.user) {
          setMessage('Authentication session could not be verified. Please try signing in again.');
          return;
        }
        signInPreview(
          data.session.user.email ?? 'member@aurayan.app',
          String(data.session.user.user_metadata?.full_name ?? 'Member'),
          'customer',
        );
        navigate('/account', { replace: true });
      } else {
        setMessage('OAuth callback ready. Connect VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to activate live Google sign-in.');
      }
    };
    finish();
    return () => {
      active = false;
    };
  }, [navigate, signInPreview]);

  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center space-y-4">
      <h1 className="font-display text-3xl text-[#F5F1E8]">Authentication Callback</h1>
      <p className="text-sm text-[#B5AEA0]">{message}</p>
      <Link to="/login" className="inline-block text-xs text-[#D4AF37] hover:underline">Return to Sign In</Link>
    </div>
  );
}
