import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Trash2 } from 'lucide-react';
import CarimLogo from '@/components/CarimLogo';

export default function DeleteAccount() {
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = 'Delete Account — CARIM';
    return () => {
      document.title = 'CARIM — Roadside Assistance & Operations Portal';
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    const subject = encodeURIComponent('Account Deletion Request — CARIM');
    const body = encodeURIComponent(
      `Please permanently delete my CARIM account and associated personal data.\n\nRegistered Email: ${email.trim()}\nReason (optional): ${reason.trim() || 'N/A'}`
    );
    window.location.href = `mailto:info@compellersdigitals.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F1A44] font-sans antialiased flex flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
          <Link to="/" aria-label="Return to CARIM home">
            <CarimLogo variant="light" showTagline size="sm" />
          </Link>
          <nav className="flex items-center gap-5">
            <Link to="/privacy-policy" className="text-[13px] font-semibold text-slate-500 transition-colors hover:text-[#0F1A44]">
              Privacy Policy
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F1A44] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#1C3575]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to home</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-3xl px-5 sm:px-6 py-12 sm:py-16">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Data Control</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F1A44] mb-3">
          Delete Your CARIM Account
        </h1>
        <p className="text-slate-600 text-base leading-relaxed mb-8">
          CARIM (operated by Compellers Mobile Service Limited / Compellers Digitals) allows you to permanently delete your account and associated personal data either inside the mobile app or through this page.
        </p>

        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0F1A44] mb-3">Option 1: Delete Inside the CARIM App</h2>
            <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-[15px] text-slate-600">
              <li>Open the <strong>CARIM</strong> mobile app and sign in.</li>
              <li>Go to <strong>Profile</strong> (Customers) or <strong>Dashboard</strong> (Service Providers).</li>
              <li>Tap <strong>Delete Account</strong> and confirm your request.</li>
            </ol>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0F1A44] mb-2">Option 2: Request Deletion Online</h2>
            <p className="text-sm text-slate-600 mb-5">
              Enter your registered CARIM email below to submit a permanent deletion request to{' '}
              <a href="mailto:info@compellersdigitals.com" className="font-semibold text-[#0F1A44] underline">
                info@compellersdigitals.com
              </a>.
            </p>

            {submitted ? (
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-5 flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#0F1A44] flex-shrink-0 mt-0.5" />
                <div className="text-sm text-slate-600">
                  <p className="font-bold text-[#0F1A44] mb-1">Deletion email prepared</p>
                  <p>
                    If your email app did not open automatically, send an email from <strong>{email}</strong> to{' '}
                    <a href="mailto:info@compellersdigitals.com" className="font-semibold text-[#0F1A44] underline">
                      info@compellersdigitals.com
                    </a>{' '}
                    with the subject <strong>Account Deletion Request — CARIM</strong>.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="delete-email" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Registered Email Address
                  </label>
                  <input
                    id="delete-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0F1A44] focus:border-[#0F1A44] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="delete-reason" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Reason (Optional)
                  </label>
                  <textarea
                    id="delete-reason"
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Optional feedback..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0F1A44] focus:border-[#0F1A44] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0F1A44] hover:bg-[#1C3575] px-6 py-3 text-sm font-semibold text-white transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Request Account Deletion
                </button>
              </form>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0F1A44] mb-3">What Data Is Deleted vs. Retained</h2>
            <ul className="space-y-2 text-sm sm:text-[15px] text-slate-600">
              <li>• <strong>Permanently deleted within 30 days:</strong> Profile details (name, email, phone, avatar), saved vehicles, location history, uploaded fault photos, and verification documents.</li>
              <li>• <strong>Retained only where required by law:</strong> Limited financial/payout transaction records required for tax, fraud prevention, or regulatory compliance.</li>
            </ul>
          </section>
        </div>
      </main>

      <footer className="bg-[#0F1A44] border-t border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <span>© 2026 CARIM · Compellers Mobile Service Limited (Compellers Digitals).</span>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
