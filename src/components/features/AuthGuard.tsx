import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
  /** Optional: restrict to specific roles */
  allowedRoles?: string[];
}

export default function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      // Redirect to login, preserving the attempted URL
      navigate('/login', { replace: true, state: { from: location.pathname } });
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      // Redirect to dashboard if user doesn't have required role
      navigate('/dashboard', { replace: true });
    }
  }, [user, isLoading, navigate, location, allowedRoles]);

  // Loading state — full screen spinner
  if (isLoading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center"
        style={{ background: 'hsl(var(--sidebar-background))' }}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'hsl(var(--primary))' }}>
            <span className="text-white font-black text-lg">RX</span>
          </div>
          <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
          <p className="text-sm" style={{ color: 'hsl(220 10% 50%)' }}>
            Verifying session…
          </p>
        </div>
      </div>
    );
  }

  // Not authenticated — render nothing (useEffect handles redirect)
  if (!user) return null;

  // Role mismatch — render nothing (useEffect handles redirect)
  if (allowedRoles && !allowedRoles.includes(user.role)) return null;

  return <>{children}</>;
}
