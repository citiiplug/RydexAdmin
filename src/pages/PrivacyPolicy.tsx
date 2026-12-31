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
    title: '1. Introduction and Scope',
    paragraphs: [
      'This Privacy Policy explains how Compellers Mobile Service Limited ("CARIM", "we", "us", or "our") collects, uses, stores, shares, and protects personal information when you use the CARIM mobile application, website, and related roadside assistance services (collectively, the "Platform").',
      'By creating an account, requesting roadside assistance, registering as a service provider, or using the CARIM Platform, you acknowledge the practices described in this Privacy Policy.',
    ],
  },
  {
    id: '2',
    title: '2. Information We Collect',
    paragraphs: [
      'We collect only the information necessary to connect vehicle owners with verified mechanics, towing operators, and roadside assistance professionals, and to keep the Platform safe and reliable.',
    ],
    bullets: [
      'Account and Profile Information: Your full name, email address, phone number, authentication credentials, profile photo, and role (customer or service provider).',
      'Vehicle and Service Request Details: Vehicle make, model, year, registration details, fault descriptions, diagnostic notes, quotations, invoices, and service history.',
      'Service Provider Verification (KYC) Data: Government-issued identity documents, CAC business registration details, professional certifications, workshop/base location (State and LGA), and bank account details for payouts.',
      'Location Data: Precise GPS coordinates and approximate location collected while you use the app, go online as a provider, or participate in an active dispatch so we can match nearby providers and display live arrival ETAs.',
      'Media and Communications: Photos, videos, and audio/microphone media you choose to upload or record for vehicle fault diagnosis, inspection proof, or profile pictures, as well as in-app chat messages and support inquiries.',
      'Payment and Transaction Information: Payment references, wallet balances, payout records, and refund history processed via our third-party payment partners. We do not store full card numbers or CVV codes on our servers.',
      'Device and Technical Data: Device model, operating system version, app version, crash logs, and push notification tokens.',
    ],
  },
  {
    id: '3',
    title: '3. How We Use Your Information',
    bullets: [
      'To create and manage your CARIM account and authenticate your sessions.',
      'To match customers with nearby verified mechanics or towing providers and display real-time dispatch tracking and ETAs.',
      'To enable fault diagnosis, quotation review, job approval, and in-app communication between customers and providers.',
      'To verify service provider identity, qualifications, and payout eligibility.',
      'To process payments, escrow holds, provider payouts, and refunds securely.',
      'To send essential service notifications (job updates, arrival alerts, security codes, and payout status).',
      'To investigate disputes, prevent fraud, enforce our Terms of Service, and comply with Nigerian and international legal obligations.',
    ],
  },
  {
    id: '4',
    title: '4. App Permissions',
    paragraphs: [
      'The CARIM mobile app may request the following device permissions, which you can manage at any time in your device settings:',
    ],
    bullets: [
      'Location (When in Use / Active Dispatch): Used to detect your breakdown or service location, match nearby mechanics or tow trucks, and share live arrival ETAs.',
      'Camera and Photo Library: Used to capture or attach vehicle fault photos, inspection proof, verification documents, and profile pictures.',
      'Microphone: Used only when you record or play diagnostic audio/video media.',
      'Face ID / Biometrics: Used locally on your device to confirm sensitive actions such as wallet payouts and account deletion. Biometric data never leaves your device.',
      'Notifications: Used to deliver real-time service requests, dispatch status updates, and security alerts.',
    ],
  },
  {
    id: '5',
    title: '5. How We Share Your Information',
    paragraphs: [
      'We do not sell your personal information. We share data only in the following limited circumstances:',
    ],
    bullets: [
      'Between Customers and Service Providers: When a service request is matched or accepted, relevant details (name, vehicle info, fault description, location, and contact/chat access) are shared so the service can be completed.',
      'Service and Infrastructure Providers: Trusted third-party providers that power our backend database, authentication, cloud storage, mapping/location services, push notifications (e.g., Expo/Firebase), and payment processing (e.g., Paystack/Stripe).',
      'Legal and Safety Disclosures: When required by law, court order, or regulatory authority, or when reasonably necessary to protect the safety, rights, or property of users, CARIM, or the public.',
    ],
  },
  {
    id: '6',
    title: '6. Data Retention and Security',
    paragraphs: [
      'We retain personal data only for as long as needed to provide the Platform, maintain transaction and tax records, resolve disputes, and comply with applicable law.',
      'We use encryption in transit (HTTPS/TLS), access controls, and secure cloud infrastructure to protect your information against unauthorised access, alteration, or loss. Identity documents submitted for provider vetting are encrypted and restricted to authorised verification personnel.',
    ],
  },
  {
    id: '7',
    title: '7. Account and Data Deletion',
    paragraphs: [
      'You may delete your CARIM account and associated personal data at any time:',
    ],
    bullets: [
      'In the CARIM App: Open your Profile or Dashboard, select "Delete Account", and follow the confirmation steps.',
      'By Email Request: Visit https://carim.compellersdigitals.com/delete-account or send a deletion request from your registered email address to info@compellersdigitals.com with the subject "Account Deletion Request — CARIM".',
      'Upon verified deletion, we remove or anonymise your personal profile data within 30 days, except where limited transaction or legal compliance records must be retained by law.',
    ],
  },
  {
    id: '8',
    title: '8. Your Privacy Rights',
    paragraphs: [
      'Depending on your jurisdiction (including the Nigeria Data Protection Act), you have the right to:',
    ],
    bullets: [
      'Request access to the personal information we hold about you.',
      'Request correction of inaccurate or incomplete information.',
      'Request deletion of your account and personal data.',
      'Withdraw consent for optional permissions (such as location or notifications) via your device settings.',
      'Lodge a complaint with us or with the Nigeria Data Protection Commission (NDPC).',
    ],
  },
  {
    id: '9',
    title: "9. Children's Privacy",
    paragraphs: [
      'CARIM is not directed to individuals under the age of 18, and we do not knowingly collect personal information from children. If you believe a minor has provided personal data to us, please contact info@compellersdigitals.com so we can remove it.',
    ],
  },
  {
    id: '10',
    title: '10. Changes to This Policy',
    paragraphs: [
      'We may update this Privacy Policy from time to time to reflect changes in our services or legal requirements. Any updates will be posted on this page with an updated effective date.',
    ],
  },
  {
    id: '11',
    title: '11. Contact Us',
    paragraphs: [
      'If you have any questions, privacy requests, or complaints about this Privacy Policy or how CARIM handles your data, please contact:',
    ],
    bullets: [
      'App Name: CARIM',
      'Company: Compellers Mobile Service Limited (Compellers Digitals)',
      'Address: 17b Foresquare Avenue, Orisunbare, Lagos, Nigeria',
      'Email: info@compellersdigitals.com',
      'Telephone: +234 706 199 4082',
    ],
  },
];

export default function PrivacyPolicy() {
  useEffect(() => {
    document.title = 'Privacy Policy — CARIM';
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
            <Link to="/terms" className="text-[13px] font-semibold text-slate-500 transition-colors hover:text-[#0F1A44]">
              Terms of Service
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
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Legal &amp; Privacy</span>
          </div>
          <h1 className="max-w-3xl text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F1A44]">
            CARIM Privacy Policy
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            How CARIM (operated by Compellers Mobile Service Limited) collects, uses, protects, and deletes your personal data.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] px-5 py-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Effective date</p>
              <p className="mt-1 text-sm font-bold text-[#0F1A44]">
                <time dateTime="2026-12-29">December 29, 2026</time>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] px-5 py-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Operator</p>
              <p className="mt-1 text-sm font-bold text-[#0F1A44]">Compellers Mobile Service Limited</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] px-5 py-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Privacy Contact</p>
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
            <nav aria-label="Privacy policy sections" className="max-h-[calc(100vh-160px)] space-y-1 overflow-y-auto pr-1">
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
            <Link to="/privacy-policy" className="text-white font-semibold">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <a href="mailto:info@compellersdigitals.com" className="hover:text-white transition-colors">
              info@compellersdigitals.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
