import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, Loader2, CheckCircle, Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import CarimLogo from '@/components/CarimLogo';
import heroTopdownRoad from '@/assets/hero-topdown-road.webp';
import { toast } from 'sonner';

type View = 'login' | 'forgot' | 'forgot-sent';

export default function Login() {
  const [view, setView] = useState<View>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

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
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);
    if (result.success) {
      toast.success('Welcome to CARIM Portal');
      navigate(from, { replace: true });
    } else {
      setError(result.error ?? 'Sign in failed. Please try again.');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      setResetError('Please enter your email address.');
      return;
    }
    setResetError('');
    setIsSendingReset(true);

    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setIsSendingReset(false);
    if (resetErr) {
      setResetError(resetErr.message);
    } else {
      setView('forgot-sent');
    }
  };

  if (isLoading) return null;

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white text-[#0F1A44] font-sans antialiased">
      {/* ── Left 50%: Minimalist White Auth Column ── */}
      <div className="lg:col-span-6 flex flex-col justify-between px-6 sm:px-12 py-8 sm:py-10 min-h-screen bg-white">
        {/* Top Centered Brand */}
        <div className="flex justify-center pt-2">
          <Link to="/" aria-label="Return to CARIM home">
            <CarimLogo variant="light" showTagline size="lg" />
          </Link>
        </div>

        {/* Center Form */}
        <div className="w-full max-w-[360px] mx-auto my-auto py-10">
          {view === 'login' && (
            <>
              <div className="text-center mb-8">
                <h1 className="text-3xl sm:text-[2.25rem] font-extrabold text-[#0F1A44] tracking-tight mb-2">
                  Welcome back!
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Your operations, your team, your flow — all in one place.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl mb-4 bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-3.5">
                <div>
                  <label className="sr-only" htmlFor="login-email">Email Address</label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="email"
                    className="w-full px-4 py-3 text-sm rounded-xl bg-white text-[#0F1A44] placeholder:text-slate-400 border border-slate-200 focus:border-[#0F1A44] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <div className="relative">
                    <label className="sr-only" htmlFor="login-password">Password</label>
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="w-full px-4 py-3 pr-10 text-sm rounded-xl bg-white text-[#0F1A44] placeholder:text-slate-400 border border-slate-200 focus:border-[#0F1A44] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0F1A44]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex justify-end mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(email);
                        setView('forgot');
                        setResetError('');
                      }}
                      className="text-xs font-medium text-slate-500 hover:text-[#0F1A44] transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-full bg-[#0F1A44] hover:bg-[#1C3575] text-white font-semibold text-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2 shadow-[0_10px_25px_-5px_rgba(15,26,68,0.25)]"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Sign in with email</span>
                </button>
              </form>

              <p className="text-center text-xs text-slate-500 mt-6">
                Want to join as a provider?{' '}
                <Link to="/#provider-register" className="font-semibold text-[#0F1A44] underline underline-offset-2">
                  Register here
                </Link>
              </p>
            </>
          )}

          {view === 'forgot' && (
            <>
              <button
                type="button"
                onClick={() => setView('login')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F1A44] mb-6"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to sign in
              </button>

              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F1A44] tracking-tight mb-2">
                  Reset password
                </h1>
                <p className="text-sm text-slate-500">
                  Enter your email and we’ll send you a reset link.
                </p>
              </div>

              {resetError && (
                <div className="flex items-center gap-2 p-3 rounded-xl mb-4 bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{resetError}</span>
                </div>
              )}

              <form onSubmit={handleForgotPassword} className="space-y-4">
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  className="w-full px-4 py-3 text-sm rounded-xl bg-white text-[#0F1A44] placeholder:text-slate-400 border border-slate-200 focus:border-[#0F1A44] focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  disabled={isSendingReset}
                  className="w-full py-3.5 rounded-full bg-[#0F1A44] hover:bg-[#1C3575] text-white font-semibold text-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {isSendingReset && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Send reset link</span>
                </button>
              </form>
            </>
          )}

          {view === 'forgot-sent' && (
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-[#F8FAFC] border border-slate-200 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-6 h-6 text-[#0F1A44]" />
              </div>
              <h1 className="text-2xl font-extrabold text-[#0F1A44] tracking-tight mb-2">Check your email</h1>
              <p className="text-sm text-slate-500 mb-6">
                We sent a password reset link to <strong className="text-[#0F1A44]">{forgotEmail}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setView('login')}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F1A44] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1C3575] transition-colors"
              >
                <Mail className="w-4 h-4" />
                Back to sign in
              </button>
            </div>
          )}
        </div>

        {/* Bottom Legal Links */}
        <div className="flex items-center justify-center gap-5 text-xs text-slate-400 font-medium">
          <a href="mailto:info@compellersdigitals.com" className="hover:text-[#0F1A44] transition-colors">
            Help
          </a>
          <span>·</span>
          <Link to="/terms" className="hover:text-[#0F1A44] transition-colors">
            Terms
          </Link>
          <span>·</span>
          <Link to="/privacy-policy" className="hover:text-[#0F1A44] transition-colors">
            Privacy
          </Link>
        </div>
      </div>

      {/* ── Right 50%: Monochrome Dithered / Halftone Editorial Visual ── */}
      <div className="hidden lg:block lg:col-span-6 relative overflow-hidden bg-slate-100">
        <img
          src={heroTopdownRoad}
          alt="CARIM roadside navigation"
          className="absolute inset-0 w-full h-full object-cover grayscale contrast-150 brightness-105"
        />
        {/* Halftone dither dot-grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-35"
          style={{
            backgroundImage: 'radial-gradient(#0F1A44 1px, transparent 1px)',
            backgroundSize: '4px 4px',
          }}
        />
      </div>
    </div>
  );
}
