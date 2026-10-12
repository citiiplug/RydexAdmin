import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Shield, AlertCircle, Loader2, CheckCircle, Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

type View = 'login' | 'forgot' | 'forgot-sent';

export default function Login() {
  const [view, setView] = useState<View>('login');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [resetError, setResetError] = useState('');

  const { login, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from ?? '/dashboard';

  useEffect(() => {
    if (!isLoading && user) navigate(from, { replace: true });
  }, [user, isLoading, navigate, from]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Please enter your email and password.'); return; }
    setError('');
    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);
    if (result.success) {
      toast.success('Welcome to RYDEX Admin Portal');
      navigate(from, { replace: true });
    } else {
      setError(result.error ?? 'Sign in failed. Please try again.');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) { setResetError('Please enter your email address.'); return; }
    setResetError('');
    setIsSendingReset(true);

    const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setIsSendingReset(false);
    if (error) {
      setResetError(error.message);
    } else {
      setView('forgot-sent');
    }
  };

  if (isLoading) return null;

  return (
    <div className="min-h-screen flex" style={{ background: 'hsl(var(--sidebar-background))' }}>

      {/* ── Left Branding Panel ── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full" style={{ background: 'hsl(var(--primary))', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full" style={{ background: 'hsl(var(--primary))', transform: 'translate(-30%, 30%)' }} />
        </div>
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'hsl(var(--primary))' }}>
            <span className="text-white font-black text-lg">R</span>
          </div>
          <div>
            <div className="font-black text-white text-2xl tracking-wider">RYDEX</div>
            <div className="text-xs font-medium tracking-widest uppercase" style={{ color: 'hsl(var(--primary))' }}>Operations Portal</div>
          </div>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Roadside assistance,<br />
            <span style={{ color: 'hsl(var(--primary))' }}>reimagined.</span>
          </h1>
          <p className="text-lg" style={{ color: 'hsl(220 10% 60%)' }}>
            Complete operational control over the RYDEX marketplace.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-4">
            {[
              { label: 'Active Requests', value: '234', icon: '🔴' },
              { label: 'Online Providers', value: '892', icon: '🟢' },
              { label: 'Revenue Today', value: '₦2.84M', icon: '💰' },
              { label: 'Completed Jobs', value: '412', icon: '✅' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl p-4" style={{ background: 'hsl(220 25% 14%)' }}>
                <div className="text-xl mb-1">{stat.icon}</div>
                <div className="text-xl font-bold text-white">{stat.value}</div>
                <div className="text-xs" style={{ color: 'hsl(220 10% 55%)' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2">
          <Shield className="w-4 h-4" style={{ color: 'hsl(var(--primary))' }} />
          <span className="text-sm" style={{ color: 'hsl(220 10% 50%)' }}>Secured with enterprise-grade authentication</span>
        </div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary))' }}>
              <span className="text-white font-black text-sm">R</span>
            </div>
            <span className="font-black text-white text-xl">RYDEX</span>
          </div>

          <div className="rounded-2xl p-8" style={{ background: 'hsl(220 25% 12%)', border: '1px solid hsl(220 25% 18%)' }}>

            {/* ── VIEW: LOGIN ── */}
            {view === 'login' && (
              <>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white">Welcome back</h2>
                  <p className="text-sm mt-1" style={{ color: 'hsl(220 10% 55%)' }}>Sign in to your admin account</p>
                </div>

                {error && (
                  <div className="flex items-center gap-2 p-3 rounded-lg mb-4" style={{ background: 'hsl(0 84% 60% / 0.1)', border: '1px solid hsl(0 84% 60% / 0.3)' }}>
                    <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@rydex.ng"
                      className="w-full px-3 py-3 text-sm rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors"
                      style={{ background: 'hsl(220 30% 8%)', border: '1px solid hsl(220 25% 22%)' }}
                      onFocus={(e) => (e.target.style.borderColor = 'hsl(var(--primary))')}
                      onBlur={(e) => (e.target.style.borderColor = 'hsl(220 25% 22%)')}
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-sm font-medium text-white">Password</label>
                      <button
                        type="button"
                        onClick={() => { setForgotEmail(email); setView('forgot'); setResetError(''); }}
                        className="text-xs hover:underline transition-colors"
                        style={{ color: 'hsl(var(--primary))' }}
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full px-3 py-3 pr-10 text-sm rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors"
                        style={{ background: 'hsl(220 30% 8%)', border: '1px solid hsl(220 25% 22%)' }}
                        onFocus={(e) => (e.target.style.borderColor = 'hsl(var(--primary))')}
                        onBlur={(e) => (e.target.style.borderColor = 'hsl(220 25% 22%)')}
                        autoComplete="current-password"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                        style={{ color: 'hsl(220 10% 50%)' }}>
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                    style={{ background: 'hsl(var(--primary))' }}
                  >
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {isSubmitting ? 'Signing in…' : 'Sign In'}
                  </button>
                </form>

                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t" style={{ borderColor: 'hsl(220 25% 20%)' }} />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-3 text-xs" style={{ background: 'hsl(220 25% 12%)', color: 'hsl(220 10% 40%)' }}>or</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { setEmail('admin@rydex.ng'); setPassword('Admin@2026'); setError(''); }}
                  className="w-full py-3 rounded-lg font-semibold text-sm transition-all hover:opacity-80 border flex items-center justify-center gap-2"
                  style={{ background: 'hsl(220 25% 18%)', borderColor: 'hsl(220 25% 24%)', color: 'hsl(220 10% 70%)' }}
                >
                  <span className="text-base">🚀</span> Demo Login
                </button>
              </>
            )}

            {/* ── VIEW: FORGOT PASSWORD ── */}
            {view === 'forgot' && (
              <>
                <button
                  onClick={() => { setView('login'); setResetError(''); }}
                  className="flex items-center gap-1.5 text-sm mb-5 transition-colors"
                  style={{ color: 'hsl(220 10% 55%)' }}
                >
                  <ArrowLeft className="w-4 h-4" /> Back to sign in
                </button>

                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'hsl(var(--primary) / 0.15)' }}>
                    <Mail className="w-5 h-5" style={{ color: 'hsl(var(--primary))' }} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Reset your password</h2>
                    <p className="text-xs" style={{ color: 'hsl(220 10% 55%)' }}>We'll send a reset link to your email</p>
                  </div>
                </div>

                {resetError && (
                  <div className="flex items-center gap-2 p-3 rounded-lg mb-4" style={{ background: 'hsl(0 84% 60% / 0.1)', border: '1px solid hsl(0 84% 60% / 0.3)' }}>
                    <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                    <p className="text-sm text-destructive">{resetError}</p>
                  </div>
                )}

                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="admin@rydex.ng"
                      className="w-full px-3 py-3 text-sm rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors"
                      style={{ background: 'hsl(220 30% 8%)', border: '1px solid hsl(220 25% 22%)' }}
                      onFocus={(e) => (e.target.style.borderColor = 'hsl(var(--primary))')}
                      onBlur={(e) => (e.target.style.borderColor = 'hsl(220 25% 22%)')}
                      autoComplete="email"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSendingReset}
                    className="w-full py-3 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2"
                    style={{ background: 'hsl(var(--primary))' }}
                  >
                    {isSendingReset && <Loader2 className="w-4 h-4 animate-spin" />}
                    {isSendingReset ? 'Sending…' : 'Send Reset Link'}
                  </button>
                </form>
              </>
            )}

            {/* ── VIEW: FORGOT SENT ── */}
            {view === 'forgot-sent' && (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ background: 'hsl(142 71% 45% / 0.15)' }}>
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
                <p className="text-sm mb-1" style={{ color: 'hsl(220 10% 60%)' }}>
                  We sent a password reset link to:
                </p>
                <p className="text-sm font-semibold mb-5" style={{ color: 'hsl(var(--primary))' }}>
                  {forgotEmail}
                </p>
                <p className="text-xs mb-6" style={{ color: 'hsl(220 10% 50%)' }}>
                  Click the link in the email to set a new password. The link will expire in 1 hour. Check your spam folder if you don't see it.
                </p>
                <button
                  onClick={() => setView('login')}
                  className="text-sm hover:underline transition-colors"
                  style={{ color: 'hsl(var(--primary))' }}
                >
                  ← Back to sign in
                </button>
              </div>
            )}
          </div>

          <p className="text-center mt-4 text-xs" style={{ color: 'hsl(220 10% 40%)' }}>
            Authorised personnel only. All access is logged and monitored.
          </p>
        </div>
      </div>
    </div>
  );
}
