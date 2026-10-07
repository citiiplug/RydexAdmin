import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Shield, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    const success = await login(email, password);
    setIsLoading(false);
    if (success) {
      toast.success('Welcome to RYDEX Admin Portal');
      navigate('/dashboard');
    } else {
      setError('Invalid email or password. Please try again.');
    }
  };

  const handleDemoLogin = async () => {
    setEmail('demo@rydex.ng');
    setPassword('demo123');
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    await login('demo@rydex.ng', 'demo123');
    setIsLoading(false);
    toast.success('Logged in with demo account');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'hsl(var(--sidebar-background))' }}>
      {/* Left: Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full" style={{ background: 'hsl(var(--primary))', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full" style={{ background: 'hsl(var(--primary))', transform: 'translate(-30%, 30%)' }} />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'hsl(var(--primary))' }}>
              <span className="text-white font-black text-lg">R</span>
            </div>
            <div>
              <div className="font-black text-white text-2xl tracking-wider">RYDEX</div>
              <div className="text-xs font-medium tracking-widest uppercase" style={{ color: 'hsl(var(--primary))' }}>Admin Portal</div>
            </div>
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

      {/* Right: Login form */}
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rydex.ng"
                  className="w-full px-3 py-3 text-sm rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2"
                  style={{
                    background: 'hsl(220 30% 8%)',
                    border: '1px solid hsl(220 25% 22%)',
                    outline: 'none',
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'hsl(var(--primary))'}
                  onBlur={(e) => e.target.style.borderColor = 'hsl(220 25% 22%)'}
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-white">Password</label>
                  <button type="button" className="text-xs hover:underline" style={{ color: 'hsl(var(--primary))' }}>
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3 py-3 pr-10 text-sm rounded-lg text-white placeholder-gray-500 focus:outline-none"
                    style={{
                      background: 'hsl(220 30% 8%)',
                      border: '1px solid hsl(220 25% 22%)',
                    }}
                    onFocus={(e) => e.target.style.borderColor = 'hsl(var(--primary))'}
                    onBlur={(e) => e.target.style.borderColor = 'hsl(220 25% 22%)'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'hsl(220 10% 50%)' }}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                style={{ background: 'hsl(var(--primary))' }}
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t" style={{ borderColor: 'hsl(220 25% 20%)' }} />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-3 text-gray-500" style={{ background: 'hsl(220 25% 12%)' }}>or</span>
              </div>
            </div>

            <button
              onClick={handleDemoLogin}
              disabled={isLoading}
              className="w-full py-3 rounded-lg font-medium text-sm transition-colors hover:opacity-80 disabled:opacity-50"
              style={{ background: 'hsl(220 25% 18%)', color: 'hsl(220 10% 80%)', border: '1px solid hsl(220 25% 24%)' }}
            >
              Demo Login (No credentials required)
            </button>
          </div>

          <p className="text-center mt-4 text-xs" style={{ color: 'hsl(220 10% 40%)' }}>
            Authorized personnel only. All access is logged and monitored.
          </p>
        </div>
      </div>
    </div>
  );
}
