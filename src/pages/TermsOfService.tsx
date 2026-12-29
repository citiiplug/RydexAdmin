import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import CarimLogo from '@/components/CarimLogo';

interface PolicySection {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

const sections: PolicySection[] = [
  {
    id: '1',
    title: '1. Introduction and Acceptance',
    paragraphs: [
      'These Terms of Service ("Terms") govern your access to and use of the CARIM mobile application, website, customer-support channels, and related services (collectively, the "Platform"), operated by Compellers Mobile Service Limited ("CARIM", "we", "us", or "our").',
      'By creating an account, submitting a service request, accepting a quotation, providing services through the Platform, or otherwise using the Platform, you agree to these Terms and our Privacy Policy.',
    ],
  },
  {
    id: '2',
    title: '2. Scope of CARIM Services',
    paragraphs: [
      'CARIM provides a digital roadside assistance marketplace connecting vehicle owners ("Customers") with independent automotive service providers, including mechanics, diagnostic specialists, and towing operators ("Service Providers").',
      'Unless explicitly stated in a separate written agreement, automotive repairs, diagnostics, and towing services are performed by independent Service Providers, not by CARIM employees.',
    ],
  },
  {
    id: '3',
    title: '3. Account Registration and Security',
    bullets: [
      'You must provide accurate, complete, and current registration details and keep your account credentials confidential.',
      'Service Providers must complete identity, business, and bank verification before receiving customer jobs.',
      'You are responsible for all activity carried out under your account and must notify us immediately at info@compellersdigitals.com of any unauthorised access.',
    ],
  },
  {
    id: '4',
    title: '4. Service Requests, Diagnosis, and Approval',
    bullets: [
      'Customers describe vehicle issues and share location and optional media to request assistance.',
      'Service Providers submit a diagnosis and transparent quotation before performing repairs or charging additional fees.',
      'Customers may review and approve or decline a quotation before work begins.',
    ],
  },
  {
    id: '5',
    title: '5. Fees, Payments, and Refunds',
    bullets: [
      'Applicable service fees, call-out or towing charges, and taxes are displayed before confirmation.',
      'Payments are processed securely through supported in-app payment partners. Never pay cash outside the Platform when paying for an in-app booking.',
      'Disputes, cancellations, no-shows, and refund requests are reviewed by our operations team in accordance with our fairness and safety guidelines.',
    ],
  },
  {
    id: '6',
    title: '6. Safety and Prohibited Conduct',
    bullets: [
      'Do not submit false, misleading, or duplicate service requests.',
      'Do not interfere with another user’s account, vehicle, device, or data.',
      'Do not attempt to bypass Platform security, scrape data, or upload malware.',
      'Do not carry out roadside work where traffic or environmental conditions are unsafe.',
    ],
  },
  {
    id: '7',
    title: '7. Ratings, Reviews, and User Content',
    bullets: [
      'Users may submit truthful, relevant ratings, reviews, and photographs based on genuine experiences.',
      'Do not post private information, abuse, threats, discriminatory remarks, or false allegations.',
      'CARIM may remove content that breaches these Terms or applicable law.',
    ],
  },
  {
    id: '8',
    title: '8. Privacy and Location Data',
    paragraphs: [
      'Your use of CARIM is also governed by our Privacy Policy, which explains how we collect, use, share, and protect your personal information, location data, and device permissions.',
    ],
  },
  {
    id: '9',
    title: '9. Governing Law and Contact',
    paragraphs: [
      'These Terms are governed by the laws of the Federal Republic of Nigeria.',
    ],
    bullets: [
      'Platform: CARIM',
      'Registered Company: Compellers Mobile Service Limited',
      'Address: 17b Foresquare Avenue, Orisunbare, Lagos, Nigeria',
      'Email: info@compellersdigitals.com',
      'Telephone: +234 706 199 4082',
    ],
  },
];

export default function TermsOfService() {
  useEffect(() => {
    document.title = 'Terms of Service — CARIM';
    return () => {
      document.title = 'CARIM — Roadside Assistance & Operations Portal';
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F1A44] font-sans antialiased">
      {/* ── CLEAN LIGHT HEADER ── */}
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

      {/* ── HERO HEADER ── */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 py-12 sm:py-16">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-[#F8FAFC] px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Legal &amp; Terms</span>
          </div>
          <h1 className="max-w-3xl text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F1A44]">
            CARIM Terms of Service
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            Rules and responsibilities for customers, mechanics, towing operators, and service providers using CARIM.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] px-5 py-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Effective date</p>
              <p className="mt-1 text-sm font-bold text-[#0F1A44]">
                <time dateTime="2026-12-29">December 29, 2026</time>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] px-5 py-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Jurisdiction</p>
              <p className="mt-1 text-sm font-bold text-[#0F1A44]">Federal Republic of Nigeria</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] px-5 py-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Contact</p>
              <a href="mailto:info@compellersdigitals.com" className="mt-1 block text-sm font-bold text-[#0F1A44] hover:underline">
                info@compellersdigitals.com
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTENT ── */}
      <main className="mx-auto grid max-w-6xl gap-8 px-5 sm:px-6 py-12 md:grid-cols-[240px_minmax(0,1fr)] md:py-16">
        <aside className="hidden md:block">
          <div className="sticky top-24 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <FileText className="h-3.5 w-3.5" />
              Contents
            </p>
            <nav aria-label="Terms of service sections" className="max-h-[calc(100vh-160px)] space-y-1 overflow-y-auto pr-1">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#section-${section.id}`}
                  className="block rounded-lg px-2.5 py-2 text-xs font-medium leading-5 text-slate-600 transition-colors hover:bg-[#F8FAFC] hover:text-[#0F1A44]"
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <article className="min-w-0 space-y-5">
          {sections.map((section) => (
            <section
              key={section.id}
              id={`section-${section.id}`}
              className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white px-6 py-6 shadow-sm sm:px-8 sm:py-8"
            >
              <h2 className="mb-4 border-b border-slate-100 pb-3 text-lg sm:text-xl font-extrabold text-[#0F1A44]">
                {section.title}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mb-3 text-[15px] leading-relaxed text-slate-600 last:mb-0">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-3 space-y-2.5">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-3 text-[15px] leading-relaxed text-slate-600">
                      <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F1A44]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      </main>

      {/* ── UNIFIED FOOTER ── */}
      <footer className="bg-[#0F1A44] border-t border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center">
              <span className="text-white font-extrabold text-[10px]">CR</span>
            </div>
            <span>© 2026 CARIM · Compellers Mobile Service Limited.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-white font-semibold">Terms of Service</Link>
            <a href="mailto:info@compellersdigitals.com" className="hover:text-white transition-colors">
              info@compellersdigitals.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
