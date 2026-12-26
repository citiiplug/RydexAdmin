import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Shield, CheckCircle, AlertCircle, Loader2, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import ThemeToggle from '@/components/ThemeToggle';
import { toast } from 'sonner';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [sessionReady, setSessionReady] = useState(false);
  const navigate = useNavigate();

  // Supabase sends users to this page with a session already set via the URL hash
  useEffect(() => {
    supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setSessionReady(true);
      }
    });

    // Also check if a session is already active (for cases where hash is processed before render)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setSessionReady(true);
    });
  }, []);

  const validate = () => {
    if (!password) return 'Please enter a new password.';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number.';
    if (password !== confirm) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    setError('');
    setIsSubmitting(true);

    const { error: updateError } = await supabase.auth.updateUser({ password });
    setIsSubmitting(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setIsSuccess(true);
    toast.success('Password updated successfully');

    // Sign out and redirect to login after a short delay
    setTimeout(async () => {
      await supabase.auth.signOut();
      navigate('/login', { replace: true });
    }, 3000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 text-foreground">
      <ThemeToggle className="fixed right-6 top-6 z-50 border-border bg-background text-foreground hover:bg-muted" />
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'hsl(var(--primary))' }}>
            <span className="text-white font-black text-lg">R</span>
          </div>
          <span className="font-black text-foreground text-2xl tracking-wider">RYDEX</span>
        </div>

        <div className="rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-xl">
          {isSuccess ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: 'hsl(142 71% 45% / 0.15)' }}>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">Password Updated</h2>
              <p className="text-sm mb-4 text-muted-foreground">
                Your password has been successfully changed. Redirecting you to the login page…
              </p>
              <div className="w-8 h-8 mx-auto">
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'hsl(var(--primary))' }} />
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'hsl(var(--primary) / 0.15)' }}>
                  <Lock className="w-5 h-5" style={{ color: 'hsl(var(--primary))' }} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">Set New Password</h2>
                  <p className="text-xs text-muted-foreground">Choose a strong password for your admin account</p>
                </div>
              </div>

              {!sessionReady && (
                <div className="flex items-center gap-2 p-3 rounded-lg mb-4"
                  style={{ background: 'hsl(38 92% 50% / 0.1)', border: '1px solid hsl(38 92% 50% / 0.3)' }}>
                  <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <p className="text-xs text-amber-500">
                    If you arrived via email link, your session should load automatically. If not, please request a new reset link.
                  </p>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg mb-4"
                  style={{ background: 'hsl(0 84% 60% / 0.1)', border: '1px solid hsl(0 84% 60% / 0.3)' }}>
                  <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">New Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 chars, 1 uppercase, 1 number"
                      className="w-full rounded-lg border border-input bg-background px-3 py-3 pr-10 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none"
                      onFocus={(e) => (e.target.style.borderColor = 'hsl(var(--primary))')}
                      onBlur={(e) => (e.target.style.borderColor = 'hsl(var(--input))')}
                      autoComplete="new-password"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {/* Password strength indicators */}
                  <div className="mt-2 flex gap-2">
                    {[
                      { label: '8+ chars', pass: password.length >= 8 },
                      { label: 'Uppercase', pass: /[A-Z]/.test(password) },
                      { label: 'Number', pass: /[0-9]/.test(password) },
                    ].map((req) => (
                      <div key={req.label} className={`flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full transition-colors ${
                        req.pass ? 'bg-green-500/15 text-green-700 dark:text-green-400' : 'bg-muted text-muted-foreground'
                      }`}>
                        {req.pass && <CheckCircle className="w-2.5 h-2.5" />}
                        {req.label}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Re-enter your new password"
                      className="w-full rounded-lg border border-input bg-background px-3 py-3 pr-10 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none"
                      style={{ borderColor: confirm && confirm === password ? 'hsl(142 71% 45%)' : 'hsl(var(--input))' }}
                      onFocus={(e) => (e.target.style.borderColor = 'hsl(var(--primary))')}
                      onBlur={(e) => (e.target.style.borderColor = confirm && confirm === password ? 'hsl(142 71% 45%)' : 'hsl(var(--input))')}
                      autoComplete="new-password"
                    />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !sessionReady}
                  className="w-full py-3 rounded-lg font-semibold text-sm text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                  style={{ background: 'hsl(var(--primary))' }}
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSubmitting ? 'Updating password…' : 'Update Password'}
                </button>
              </form>
            </>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 mt-4">
          <Shield className="w-3.5 h-3.5 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">All access is logged and monitored.</p>
        </div>
      </div>
    </div>
  );
}
