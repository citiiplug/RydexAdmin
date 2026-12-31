import { useState, useEffect, useRef } from 'react';
import {
  MapPin, Star, Wrench, HelpCircle, Phone, Menu, X,
  CheckCircle, ArrowRight, ArrowUpRight, Plus, Minus,
  Clock, ShieldCheck, Navigation, Check, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import ProviderRegistrationSection from '@/components/features/ProviderRegistrationSection';
import CarimLogo from '@/components/CarimLogo';
import heroTopdownRoad from '@/assets/hero-topdown-road.webp';
import providerHero from '@/assets/provider-hero.webp';
import serviceRepair from '@/assets/service-repair.webp';
import serviceTowing from '@/assets/service-towing.webp';
import serviceDiagnostic from '@/assets/service-diagnostic.webp';
import serviceEmergency from '@/assets/service-emergency.webp';
import { Link } from 'react-router-dom';

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Providers', href: '#providers' },
  { label: 'About', href: '#testimonials' },
  { label: 'Help', href: '#faq' },
];

const SERVICES = [
  {
    image: serviceRepair,
    title: 'Quick Repair',
    description: 'Flat tyre, dead battery, or overheating — connect with a nearby certified mechanic in minutes.',
    tag: 'Most Popular',
    span: 'md:col-span-7',
  },
  {
    image: serviceTowing,
    title: 'Flatbed Towing',
    description: 'Vehicle immobile? We dispatch a vetted tow operator directly to your GPS pin.',
    tag: 'Fast Dispatch',
    span: 'md:col-span-5',
  },
  {
    image: serviceDiagnostic,
    title: 'Expert Diagnostics',
    description: 'Share fault symptoms, photos, or video for an accurate diagnosis and itemised quote.',
    tag: 'Transparent Quote',
    span: 'md:col-span-5',
  },
  {
    image: serviceEmergency,
    title: 'Emergency Assist',
    description: '24/7 priority roadside response for urgent highway breakdowns and critical failures.',
    tag: '24/7 Priority',
    span: 'md:col-span-7',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Describe your issue',
    description: 'Open CARIM, pick your vehicle, and share what happened with optional photos or video.',
    badge: '30 sec',
    previewTitle: '2020 Toyota Camry · Battery & Alternator',
    previewSub: 'Location pinned · Lekki Phase 1, Lagos',
  },
  {
    step: '02',
    title: 'Get matched nearby',
    description: 'We pair you with the closest verified mechanic or towing operator suited to your fault.',
    badge: 'CAC & ID Verified',
    previewTitle: 'Tunde A. · Certified Auto Electrician',
    previewSub: '4.9 ★ (142 jobs) · 1.8 km away',
  },
  {
    step: '03',
    title: 'Track live arrival',
    description: 'Follow your provider’s route on the map with real-time ETA updates to your door or roadside.',
    badge: 'Live GPS ETA',
    previewTitle: 'Provider en route · Arriving in 4 min',
    previewSub: 'Live map tracking active',
  },
  {
    step: '04',
    title: 'Approve & pay securely',
    description: 'Review the itemised quote upfront and release payment in-app only when you’re satisfied.',
    badge: 'Escrow Protected',
    previewTitle: 'Quote Approved · Held in Escrow',
    previewSub: 'Zero hidden call-out fees',
  },
];

const PROVIDER_BENEFITS = [
  'Matched with drivers near your workshop or route',
  'Verified badge builds instant customer trust',
  'Upfront quotes with predictable bank payouts',
  'Go online or offline on your own schedule',
  'Build a public rating from completed jobs',
  'Fast settlements directly to your bank account',
];

const FAQ_ITEMS = [
  {
    category: 'Pricing',
    question: 'How much does CARIM cost to use?',
    answer: 'CARIM is free to download and use. You only pay for the automotive service you approve. All pricing is shown upfront before work begins.',
  },
  {
    category: 'Pricing',
    question: 'How is the service price determined?',
    answer: 'Your matched provider submits a diagnosis and itemised quote in the CARIM app. You review labour, parts, and any call-out fees before approving or declining.',
  },
  {
    category: 'Provider Verification',
    question: 'How does CARIM verify service providers?',
    answer: 'Every provider completes identity verification (government-issued ID), business registration (CAC), certifications, and bank account verification before receiving jobs.',
  },
  {
    category: 'Provider Verification',
    question: 'Can I review my provider before they start?',
    answer: 'Yes. You can see your matched provider’s profile, specialties, rating, and completed jobs, and you may cancel before work begins if you prefer.',
  },
  {
    category: 'Payment Security',
    question: 'Is my payment secure on CARIM?',
    answer: 'Yes. Payments are held securely in-app until you confirm that the service has been completed satisfactorily. Never pay cash outside the app for in-app bookings.',
  },
  {
    category: 'Service Availability',
    question: 'Where and when is CARIM available?',
    answer: 'CARIM operates 24/7 across major Nigerian cities including Lagos, Abuja, Port Harcourt, Enugu, Ibadan, Benin City, Kano, Kaduna, Asaba, and Warri.',
  },
];

const FAQ_CATEGORIES = ['All', 'Pricing', 'Provider Verification', 'Payment Security', 'Service Availability'];

const TESTIMONIALS = [
  {
    name: 'Adaeze O.',
    location: 'Victoria Island, Lagos',
    text: 'My tyre burst at 8pm on the expressway. CARIM sent a verified provider in under 20 minutes. Calm, fast, and stress-free.',
  },
  {
    name: 'Chukwuemeka N.',
    location: 'Wuse II, Abuja',
    text: 'Car wouldn’t start on a Monday morning. CARIM diagnosed a dead battery, replaced it, and got me to work by 9.',
  },
  {
    name: 'Fatima A.',
    location: 'Lekki, Lagos',
    text: 'Engine overheated on Ozumba Mbadiwe. The mechanic showed me the exact quote in-app before touching anything.',
  },
];

function IsometricHeroMap() {
  return (
    <div className="relative w-full max-w-6xl mx-auto mt-6 sm:mt-8 select-none">
      {/* Top white fade so the map emerges cleanly from the centered hero */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 sm:h-28 bg-gradient-to-b from-white via-white/80 to-transparent z-10" />
      {/* Side & bottom soft fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 bg-gradient-to-r from-white to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 bg-gradient-to-l from-white to-transparent z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent z-10" />

      {/* Floating Frosted Status Card (like "Your Ride · Arriving in 4 min") */}
      <div className="relative sm:absolute sm:right-[14%] sm:top-[16%] z-20 mx-auto mb-4 sm:mb-0 w-[230px] sm:w-[248px] rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200/80 p-4 shadow-[0_24px_60px_-15px_rgba(15,26,68,0.16)]">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-semibold text-slate-400">Your Mechanic</span>
          <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
        </div>
        <div className="text-xs text-slate-500 font-medium">Arriving in</div>
        <div className="text-2xl font-extrabold text-[#0F1A44] tracking-tight mb-3">
          4 <span className="text-sm font-semibold text-slate-500">min</span>
        </div>

        {/* Minimalist Isometric Car SVG */}
        <div className="flex justify-center py-2">
          <svg viewBox="0 0 120 68" className="w-28 h-16 drop-shadow-sm" fill="none">
            <ellipse cx="60" cy="56" rx="44" ry="8" fill="#0F1A44" fillOpacity="0.08" />
            <path d="M18 40 L46 24 L82 22 L104 34 L104 44 L74 56 L22 48 Z" fill="#E2E8F0" />
            <path d="M22 39 L48 25 L80 23 L100 34 L74 47 L22 39 Z" fill="#F8FAFC" />
            <path d="M40 27 L54 16 L76 15 L88 26 L68 33 L40 27 Z" fill="#CBD5E1" />
            <path d="M44 26 L55 18 L74 17 L83 25 L67 31 L44 26 Z" fill="#0F1A44" fillOpacity="0.85" />
            <ellipse cx="38" cy="48" rx="6" ry="7" fill="#0F1A44" />
            <ellipse cx="86" cy="46" rx="6" ry="7" fill="#0F1A44" />
          </svg>
        </div>

        {/* Progress Bar */}
        <div className="mt-2">
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full w-2/3 rounded-full bg-[#0F1A44]" />
          </div>
          <div className="flex justify-between text-[10px] font-semibold text-slate-400 mt-1.5">
            <span>Matched</span>
            <span className="text-[#0F1A44]">En route</span>
            <span>Arrived</span>
          </div>
        </div>
      </div>

      {/* Crisp Isometric City Map SVG */}
      <svg
        viewBox="0 0 1200 440"
        className="w-full h-[250px] sm:h-[340px] md:h-[390px] object-cover"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <rect width="1200" height="440" fill="#F8FAFC" />

        {/* Soft Park Areas */}
        <polygon points="820,240 1040,150 1180,220 960,320" fill="#E6F4EA" />
        <polygon points="40,260 220,185 340,245 160,325" fill="#EEF6F0" />

        {/* Subtle Isometric Road Grid */}
        <g stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round">
          <line x1="80" y1="380" x2="760" y2="80" />
          <line x1="260" y1="430" x2="980" y2="110" />
          <line x1="520" y1="440" x2="1160" y2="155" />
          <line x1="120" y1="140" x2="880" y2="430" />
          <line x1="340" y1="60" x2="1120" y2="370" />
          <line x1="-20" y1="240" x2="540" y2="445" />
        </g>

        {/* Minimalist 3D Isometric White/Gray Buildings */}
        {/* Block 1 */}
        <g>
          <polygon points="330,195 375,175 420,195 375,215" fill="#FFFFFF" />
          <polygon points="330,195 375,215 375,265 330,245" fill="#E2E8F0" />
          <polygon points="375,215 420,195 420,245 375,265" fill="#CBD5E1" />
        </g>
        {/* Block 2 */}
        <g>
          <polygon points="550,155 585,140 620,155 585,170" fill="#FFFFFF" />
          <polygon points="550,155 585,170 585,205 550,190" fill="#E2E8F0" />
          <polygon points="585,170 620,155 620,190 585,205" fill="#CBD5E1" />
        </g>
        {/* Block 3 (Left tall) */}
        <g>
          <polygon points="180,230 220,212 260,230 220,248" fill="#FFFFFF" />
          <polygon points="180,230 220,248 220,310 180,292" fill="#E2E8F0" />
          <polygon points="220,248 260,230 260,292 220,310" fill="#CBD5E1" />
        </g>
        {/* Block 4 (Right) */}
        <g>
          <polygon points="880,145 920,127 960,145 920,163" fill="#FFFFFF" />
          <polygon points="880,145 920,163 920,215 880,197" fill="#E2E8F0" />
          <polygon points="920,163 960,145 960,197 920,215" fill="#CBD5E1" />
        </g>

        {/* Minimalist Trees */}
        {[
          [435, 345],
          [465, 360],
          [945, 255],
          [985, 235],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <ellipse cx={cx} cy={cy + 14} rx="10" ry="5" fill="#0F1A44" fillOpacity="0.08" />
            <polygon points={`${cx},${cy - 22} ${cx - 12},${cy + 10} ${cx + 12},${cy + 10}`} fill="#86EFAC" />
            <polygon points={`${cx},${cy - 22} ${cx},${cy + 10} ${cx + 12},${cy + 10}`} fill="#4ADE80" />
          </g>
        ))}

        {/* Active Navy Route Path */}
        <path
          d="M 275 315 L 580 430 L 820 325 L 930 365 L 1060 305"
          stroke="#0F1A44"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="14 10"
        />

        {/* Destination / Driver Pin (Left) */}
        <g transform="translate(260, 235)">
          <ellipse cx="15" cy="78" rx="14" ry="6" fill="#0F1A44" fillOpacity="0.16" />
          <line x1="15" y1="42" x2="15" y2="75" stroke="#0F1A44" strokeWidth="3" />
          <path
            d="M15 0C6.7 0 0 6.7 0 15c0 11.2 15 28 15 28s15-16.8 15-28C30 6.7 23.3 0 15 0z"
            fill="#0F1A44"
          />
          <circle cx="15" cy="15" r="5.5" fill="#FFFFFF" />
        </g>

        {/* Mechanic Arrival Marker (Right on Route) */}
        <g transform="translate(1048, 293)">
          <circle cx="12" cy="12" r="14" fill="#0F1A44" fillOpacity="0.14" />
          <circle cx="12" cy="12" r="8" fill="#0F1A44" />
          <circle cx="12" cy="12" r="3.5" fill="#F59E0B" />
        </g>

        {/* Small Moving Service Vehicle on Route */}
        <g transform="translate(650, 345)">
          <ellipse cx="36" cy="34" rx="28" ry="8" fill="#0F1A44" fillOpacity="0.12" />
          <path d="M8 22 L28 12 L56 12 L68 20 L68 28 L46 35 L10 28 Z" fill="#CBD5E1" />
          <path d="M12 21 L30 13 L54 13 L64 20 L46 28 L12 21 Z" fill="#FFFFFF" />
          <path d="M26 14 L35 7 L50 7 L57 14 L43 19 L26 14 Z" fill="#0F1A44" />
          <circle cx="24" cy="29" r="4.5" fill="#0F1A44" />
          <circle cx="52" cy="28" r="4.5" fill="#0F1A44" />
        </g>
      </svg>
    </div>
  );
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [faqCategory, setFaqCategory] = useState('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-step-index'));
            if (!Number.isNaN(idx)) setActiveStep(idx);
          }
        });
      },
      { rootMargin: '-35% 0px -35% 0px', threshold: 0.1 }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (href: string) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredFaqs = FAQ_ITEMS.filter(
    (f) => faqCategory === 'All' || f.category === faqCategory
  );

  return (
    <div className="min-h-screen bg-white text-[#0F1A44] font-sans overflow-x-clip antialiased selection:bg-[#0F1A44] selection:text-white">
      {/* ── ULTRA-CLEAN MINIMALIST NAVBAR ── */}
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-200',
          scrolled ? 'bg-white/90 backdrop-blur-md border-b border-slate-200/70' : 'bg-white/80 backdrop-blur-sm'
        )}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center"
            aria-label="CARIM home"
          >
            <CarimLogo variant="light" showTagline size="md" />
          </button>

          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <button
                key={link.label}
                onClick={() => scrollTo(link.href)}
                className="text-slate-500 hover:text-[#0F1A44] text-[13px] font-semibold transition-colors"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={() => scrollTo('#provider-register')}
              className="text-[13px] font-semibold text-slate-600 hover:text-[#0F1A44] transition-colors"
            >
              Become a Pro
            </button>
            <button
              onClick={() => scrollTo('#download')}
              className="bg-[#0F1A44] hover:bg-[#1C3575] text-white text-[13px] font-semibold px-4 py-2 rounded-full transition-colors"
            >
              Get App
            </button>
          </div>

          <button
            className="md:hidden text-[#0F1A44] p-2 rounded-lg hover:bg-slate-100"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-6 py-4 space-y-2 shadow-lg">
            {NAV_LINKS.map((link) => (
              <button
                key={link.label}
                onClick={() => scrollTo(link.href)}
                className="block text-slate-700 hover:text-[#0F1A44] text-sm font-semibold w-full text-left py-2"
              >
                {link.label}
              </button>
            ))}
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              <button
                onClick={() => scrollTo('#provider-register')}
                className="border border-slate-200 text-[#0F1A44] text-sm font-semibold px-4 py-2.5 rounded-full w-full"
              >
                Become a Pro
              </button>
              <button
                onClick={() => scrollTo('#download')}
                className="bg-[#0F1A44] text-white text-sm font-semibold px-4 py-2.5 rounded-full w-full"
              >
                Get App
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ── 50/50 SPLIT HERO (Responsive across Mobile, Tablet & Desktop) ── */}
      <section className="relative bg-white border-b border-slate-200/70">
        <div className="grid grid-cols-1 md:grid-cols-12 md:min-h-[560px] lg:min-h-[660px]">
          {/* Left 50%: Clean White Copy & Checkmarks */}
          <div className="md:col-span-6 flex flex-col justify-center px-5 sm:px-8 md:pl-8 md:pr-6 lg:pl-12 lg:pr-10 xl:pr-14 pt-24 pb-8 sm:pt-28 sm:pb-10 md:py-24 bg-white">
            <div className="w-full max-w-[440px] mx-auto md:ml-auto md:mr-0 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8FAFC] border border-slate-200/80 mb-4 sm:mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  24/7 Roadside Assistance
                </span>
              </div>

              <h1 className="text-[2.1rem] sm:text-[2.75rem] md:text-[2.35rem] lg:text-[3.1rem] xl:text-[3.35rem] font-extrabold text-[#0F1A44] leading-[1.08] tracking-[-0.035em] mb-4 sm:mb-5">
                Get a verified
                <br />
                mechanic{' '}
                <span className="text-slate-400">in minutes.</span>
              </h1>

              <p className="text-slate-500 text-sm md:text-[14.5px] lg:text-base leading-relaxed mb-6 sm:mb-7 max-w-sm mx-auto md:mx-0">
                Request a certified mechanic or tow truck, track live arrival, and approve your quote before work begins.
              </p>

              <div className="mb-6 sm:mb-8">
                <button
                  onClick={() => scrollTo('#download')}
                  className="w-full sm:w-auto bg-[#0F1A44] hover:bg-[#1C3575] text-white font-semibold px-7 py-3.5 rounded-full text-sm transition-all shadow-[0_10px_25px_-5px_rgba(15,26,68,0.28)]"
                >
                  Get the CARIM app
                </button>
              </div>

              <ul className="space-y-2.5 text-[13px] sm:text-[13.5px] lg:text-[14px] text-slate-600 font-medium inline-block text-left">
                {[
                  'Dispatched to your exact GPS pin',
                  'Live arrival tracking on the map',
                  'Upfront itemised quotes',
                  'Escrow-protected in-app payments',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#0F1A44] flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right 50%: Photorealistic Top-Down Road Visual + Floating Status Card */}
          <div className="md:col-span-6 relative bg-white md:bg-[#F1F5F9]">
            <div className="relative h-[300px] sm:h-[380px] md:h-full md:min-h-full bg-[#F1F5F9] overflow-hidden">
              <img
                src={heroTopdownRoad}
                alt="CARIM live roadside navigation"
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover object-[center_22%] sm:object-[25%_22%] md:object-[22%_center] lg:object-center"
              />
              {/* Soft left edge blend into white column */}
              <div className="pointer-events-none hidden md:block absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white/50 to-transparent" />
            </div>

            {/* Floating White Location / Dispatch Card: stacked cleanly below on <sm, floating on sm+ */}
            <div className="relative -mt-10 mx-4 mb-6 sm:mt-0 sm:mx-0 sm:mb-0 sm:absolute sm:right-5 sm:top-1/2 sm:-translate-y-1/2 md:top-auto md:translate-y-0 md:right-3 md:bottom-4 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:right-5 xl:right-10 z-10 sm:w-[240px] md:w-[205px] lg:w-[248px] xl:w-[275px] rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/80 p-4 md:p-3.5 lg:p-5 shadow-[0_24px_60px_-15px_rgba(15,26,68,0.18)]">
              <div className="inline-flex items-center gap-1 bg-emerald-500 text-white text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 rounded-full mb-2 lg:mb-3">
                <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-white text-white" />
                4.9 / 5
              </div>

              <div className="text-base lg:text-lg font-extrabold text-[#0F1A44] tracking-tight">Lekki Phase 1</div>
              <div className="text-[11px] lg:text-xs text-slate-400 font-medium mb-2 lg:mb-3">Lagos, Nigeria</div>

              <p className="text-xs md:hidden lg:block text-slate-600 leading-relaxed mb-3 lg:mb-4">
                <strong className="text-[#0F1A44]">324 drivers</strong> assisted near this corridor in the last 7 days.
              </p>

              <div className="border-t border-slate-100 py-2 flex items-center justify-between text-[11px] lg:text-xs">
                <span className="text-slate-500 font-medium">Avg. arrival</span>
                <span className="font-bold text-[#0F1A44]">14 min</span>
              </div>

              <div className="border-t border-slate-100 py-2 flex items-center justify-between text-[11px] lg:text-xs">
                <span className="text-slate-500 font-medium">Verified pros</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-[#0F1A44]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                  18 online
                </span>
              </div>

              <button
                onClick={() => scrollTo('#download')}
                className="mt-1 pt-2 border-t border-slate-100 w-full flex items-center justify-between text-[11px] lg:text-xs font-semibold text-[#0F1A44] hover:text-[#1C3575] transition-colors"
              >
                <span>Request a mechanic</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── MINIMALIST TRUST STRIP ── */}
      <div className="border-y border-slate-200/70 bg-[#F8FAFC] py-5">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-wrap items-center justify-center sm:justify-between gap-x-8 gap-y-3 text-xs font-semibold text-slate-500">
          <span className="uppercase tracking-widest text-slate-400">24/7 Across Nigeria</span>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[#0F1A44]/80">
            <span>Lagos</span>
            <span>·</span>
            <span>Abuja</span>
            <span>·</span>
            <span>Port Harcourt</span>
            <span>·</span>
            <span>Ibadan</span>
            <span>·</span>
            <span>Enugu</span>
            <span>·</span>
            <span>Benin City</span>
          </div>
        </div>
      </div>

      {/* ── SCROLL-LINKED STICKY HOW IT WORKS ── */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="max-w-xl mb-14">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">How It Works</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F1A44] tracking-tight">
              Four calm steps from breakdown to back on the road.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Scrollable Step Cards */}
            <div className="lg:col-span-6 space-y-6 sm:space-y-10">
              {HOW_IT_WORKS.map((item, idx) => {
                const isActive = activeStep === idx;
                return (
                  <button
                    key={item.step}
                    ref={(el) => {
                      stepRefs.current[idx] = el;
                    }}
                    data-step-index={idx}
                    onClick={() => setActiveStep(idx)}
                    className={cn(
                      'w-full text-left rounded-3xl p-6 sm:p-8 border transition-all duration-300 min-h-[180px] flex flex-col justify-between',
                      isActive
                        ? 'bg-[#F8FAFC] border-[#0F1A44]/30 shadow-[0_16px_40px_-15px_rgba(15,26,68,0.1)]'
                        : 'bg-white border-slate-200/70 opacity-70 hover:opacity-100 hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <span
                        className={cn(
                          'w-10 h-10 rounded-full flex items-center justify-center text-xs font-extrabold transition-colors',
                          isActive ? 'bg-[#0F1A44] text-white' : 'bg-slate-100 text-slate-500'
                        )}
                      >
                        {item.step}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full">
                        {item.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-extrabold text-[#0F1A44] tracking-tight mb-2">{item.title}</h3>
                      <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed">{item.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Sticky Card (stays fixed while left scrolls & transitions into next card) */}
            <div className="lg:col-span-6 lg:sticky lg:top-28">
              <div className="rounded-3xl bg-[#0F1A44] p-7 sm:p-9 text-white shadow-[0_30px_70px_-15px_rgba(15,26,68,0.3)] min-h-[380px] sm:min-h-[420px] flex flex-col justify-between transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {HOW_IT_WORKS.map((s, i) => (
                      <button
                        key={s.step}
                        onClick={() => setActiveStep(i)}
                        aria-label={`View step ${s.step}`}
                        className={cn(
                          'h-1.5 rounded-full transition-all duration-300',
                          activeStep === i ? 'w-7 bg-white' : 'w-2 bg-white/25 hover:bg-white/45'
                        )}
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 border border-white/15 px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                    Step {HOW_IT_WORKS[activeStep].step} · {HOW_IT_WORKS[activeStep].badge}
                  </span>
                </div>

                <div key={activeStep} className="my-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="rounded-2xl bg-white/10 border border-white/15 p-6 backdrop-blur-sm">
                    <div className="flex items-center justify-between text-xs text-white/55 font-medium mb-2">
                      <span>CARIM Live Preview</span>
                      <span>#{`MC-0${activeStep + 1}`}</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold text-white leading-snug tracking-tight">
                      {HOW_IT_WORKS[activeStep].previewTitle}
                    </div>
                    <div className="text-xs sm:text-sm text-white/75 mt-3 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-[#F59E0B] flex-shrink-0" />
                      <span>{HOW_IT_WORKS[activeStep].previewSub}</span>
                    </div>

                    {/* Mini progress bar */}
                    <div className="mt-5 pt-4 border-t border-white/10">
                      <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-white transition-all duration-500"
                          style={{ width: `${((activeStep + 1) / HOW_IT_WORKS.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-end justify-between gap-4">
                  <p className="text-sm text-white/75 leading-relaxed max-w-md">
                    {HOW_IT_WORKS[activeStep].description}
                  </p>
                  <span className="text-3xl font-extrabold text-white/15 tabular-nums flex-shrink-0">
                    {HOW_IT_WORKS[activeStep].step}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BENTO GRID SHOWCASE (Pinterest-inspired Services + Live Metrics) ── */}
      <section id="services" className="py-20 sm:py-28 bg-[#F8FAFC] border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Services &amp; Coverage</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F1A44] tracking-tight">
                Every roadside situation,{' '}
                <span className="text-slate-400">handled calmly.</span>
              </h2>
            </div>
            <p className="text-slate-600 text-sm sm:text-base max-w-sm">
              Vetted specialists for quick fixes, flatbed towing, diagnostics, and 24/7 emergencies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Tile 1: Quick Repair (Large Photo Bento) */}
            <div className="md:col-span-7 group relative rounded-3xl overflow-hidden bg-[#0F1A44] min-h-[320px] flex flex-col justify-end p-6 sm:p-8 shadow-sm hover:shadow-xl transition-all duration-300">
              <img
                src={serviceRepair}
                alt="Quick Repair"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F1A44] via-[#0F1A44]/55 to-transparent" />
              <span className="absolute top-5 left-5 text-[11px] font-semibold text-white bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full">
                Most Popular
              </span>
              <div className="relative z-10 flex items-end justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-1.5">Quick Repair</h3>
                  <p className="text-white/80 text-sm leading-relaxed max-w-md">
                    Flat tyre, dead battery, or overheating — connect with a nearby certified mechanic in minutes.
                  </p>
                </div>
                <button
                  onClick={() => scrollTo('#download')}
                  aria-label="Get Quick Repair"
                  className="w-10 h-10 rounded-full bg-white text-[#0F1A44] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tile 2: Dark Navy Live Dispatch Bento Card */}
            <div className="md:col-span-5 rounded-3xl bg-[#0F1A44] text-white p-6 sm:p-8 flex flex-col justify-between min-h-[320px] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/10 border border-white/15 px-3 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                  Live Dispatch
                </span>
                <button
                  onClick={() => scrollTo('#download')}
                  aria-label="Get Flatbed Towing"
                  className="w-9 h-9 rounded-full bg-white text-[#0F1A44] flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              <div className="my-6 rounded-2xl bg-white/10 border border-white/15 p-4 backdrop-blur-sm">
                <div className="flex items-center justify-between text-xs text-white/60 mb-2">
                  <span>Flatbed Towing</span>
                  <span>Track #CR-4821</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                    <Navigation className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">Tow operator en route</div>
                    <div className="text-xs text-white/70">GPS pin locked · Zero guesswork</div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-extrabold tracking-tight mb-1">Flatbed Towing</h3>
                <p className="text-white/70 text-sm leading-relaxed">
                  Vehicle immobile? We dispatch a vetted tow truck directly to your exact location.
                </p>
              </div>
            </div>

            {/* Tile 3: Compact KPI / Proof Card */}
            <div className="md:col-span-4 rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-7 flex flex-col justify-between min-h-[260px]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Response Speed</span>
                <Clock className="w-4 h-4 text-[#0F1A44]/50" />
              </div>
              <div className="my-4">
                <div className="text-4xl sm:text-5xl font-extrabold text-[#0F1A44] tracking-tight tabular-nums">
                  21 <span className="text-lg font-bold text-slate-400">min</span>
                </div>
                <p className="text-xs text-slate-500 mt-1.5">Average arrival time across major cities</p>
              </div>
              <div className="flex items-center gap-2 pt-4 border-t border-slate-100 text-xs font-semibold text-[#0F1A44]">
                <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
                <span>93.4% driver satisfaction · 3,400+ pros</span>
              </div>
            </div>

            {/* Tile 4: Expert Diagnostics */}
            <div className="md:col-span-4 group relative rounded-3xl overflow-hidden bg-[#0F1A44] min-h-[260px] flex flex-col justify-end p-6 shadow-sm hover:shadow-xl transition-all duration-300">
              <img
                src={serviceDiagnostic}
                alt="Expert Diagnostics"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F1A44] via-[#0F1A44]/55 to-transparent" />
              <span className="absolute top-4 left-4 text-[11px] font-semibold text-white bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full">
                Upfront Quote
              </span>
              <div className="relative z-10">
                <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight mb-1">Expert Diagnostics</h3>
                <p className="text-white/80 text-xs sm:text-sm leading-relaxed">
                  Share symptoms, photos, or video for an itemised quote before repair.
                </p>
              </div>
            </div>

            {/* Tile 5: Emergency Assist */}
            <div className="md:col-span-4 group relative rounded-3xl overflow-hidden bg-[#0F1A44] min-h-[260px] flex flex-col justify-end p-6 shadow-sm hover:shadow-xl transition-all duration-300">
              <img
                src={serviceEmergency}
                alt="Emergency Assist"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F1A44] via-[#0F1A44]/55 to-transparent" />
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-white bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                24/7 Priority
              </span>
              <div className="relative z-10">
                <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight mb-1">Emergency Assist</h3>
                <p className="text-white/80 text-xs sm:text-sm leading-relaxed">
                  Priority roadside response for highway breakdowns and urgent failures.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials" className="py-20 sm:py-28 bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="max-w-xl mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Driver Stories</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F1A44] tracking-tight">
              Trusted on Nigerian roads.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={i}
                className="rounded-3xl p-7 bg-[#F8FAFC] border border-slate-200/80 flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 mb-5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
                    ))}
                  </div>
                  <p className="text-[#0F1A44] leading-relaxed text-[15px] font-medium mb-8">
                    “{t.text}”
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-200/70">
                  <div className="w-9 h-9 rounded-full bg-[#0F1A44] flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-[#0F1A44] text-sm">{t.name}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {t.location}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-20 sm:py-28 bg-[#F8FAFC] border-t border-slate-200/70">
        <div className="max-w-4xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">FAQ</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F1A44] tracking-tight mb-3">
              Common questions
            </h2>
            <p className="text-slate-600 text-base max-w-lg mx-auto">
              Clear answers about pricing, verification, and payment safety.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {FAQ_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setFaqCategory(cat);
                  setOpenFaq(null);
                }}
                className={cn(
                  'px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all',
                  faqCategory === cat
                    ? 'bg-[#0F1A44] text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-[#0F1A44]/40 hover:text-[#0F1A44]'
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredFaqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={i}
                  className={cn(
                    'bg-white rounded-2xl border transition-all duration-200 overflow-hidden',
                    isOpen ? 'border-[#0F1A44]/30 shadow-sm' : 'border-slate-200/80'
                  )}
                >
                  <button
                    className="w-full flex items-center justify-between px-6 py-5 text-left gap-4"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                  >
                    <span className="font-bold text-[#0F1A44] text-sm sm:text-base leading-snug">{faq.question}</span>
                    <div
                      className={cn(
                        'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors',
                        isOpen ? 'bg-[#0F1A44] text-white' : 'bg-slate-100 text-slate-600'
                      )}
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5">
                      <div className="border-t border-slate-100 pt-4">
                        <p className="text-slate-600 leading-relaxed text-sm sm:text-[15px]">{faq.answer}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center bg-white rounded-3xl border border-slate-200/80 p-8">
            <div className="w-10 h-10 rounded-full bg-[#0F1A44]/5 flex items-center justify-center mx-auto mb-3">
              <HelpCircle className="w-5 h-5 text-[#0F1A44]" />
            </div>
            <h3 className="text-lg font-bold text-[#0F1A44] mb-1">Still have questions?</h3>
            <p className="text-slate-500 text-sm mb-5">Our support team responds around the clock.</p>
            <a
              href="mailto:info@compellersdigitals.com"
              className="inline-flex items-center justify-center gap-2 bg-[#0F1A44] hover:bg-[#1C3575] text-white font-semibold px-6 py-3 rounded-full text-sm transition-colors"
            >
              <Phone className="w-4 h-4" /> Email Support
            </a>
          </div>
        </div>
      </section>

      {/* ── FOR PROVIDERS ── */}
      <section id="providers" className="py-20 sm:py-28 bg-[#0F1A44] relative overflow-hidden">
        <div className="absolute inset-0 opacity-15">
          <img
            src={providerHero}
            alt="CARIM service provider"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F1A44] via-[#0F1A44]/95 to-[#0F1A44]/80" />

        <div className="relative max-w-6xl mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 mb-6">
              <Wrench className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span className="text-white text-xs font-semibold uppercase tracking-wide">For Professionals</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 leading-tight tracking-tight">
              Turn your automotive skills into steady income.
            </h2>
            <p className="text-white/70 text-base sm:text-lg leading-relaxed mb-8">
              Join verified mechanics, towing operators, and diagnostic specialists earning consistently on CARIM.
            </p>
            <button
              onClick={() => scrollTo('#provider-register')}
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-[#0F1A44] font-bold px-7 py-3.5 rounded-full text-sm sm:text-base transition-colors"
            >
              Register as a Provider <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {PROVIDER_BENEFITS.map((benefit, i) => (
              <div
                key={i}
                className="flex items-start gap-3 bg-white/5 rounded-2xl px-5 py-3.5 border border-white/10"
              >
                <CheckCircle className="w-4 h-4 text-[#F59E0B] flex-shrink-0 mt-1" />
                <span className="text-white/85 text-sm font-medium">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProviderRegistrationSection />

      {/* ── DOWNLOAD CTA ── */}
      <section id="download" className="py-20 sm:py-28 bg-white">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <div className="rounded-[2.5rem] bg-[#F8FAFC] border border-slate-200/80 px-6 py-14 sm:px-14 sm:py-20 shadow-sm">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-sm mb-6">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
              <span className="text-[#0F1A44] text-xs font-semibold tracking-wide">
                Free on iOS &amp; Android
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F1A44] tracking-tight leading-[1.08] mb-4">
              Ready when your car isn’t.
            </h2>

            <p className="text-slate-600 text-base sm:text-lg mb-10 max-w-lg mx-auto leading-relaxed">
              Verified mechanics, upfront quotes, and secure in-app payments — ready whenever you need roadside help.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 mb-10">
              {/* App Store */}
              <button
                type="button"
                className="group w-full sm:w-auto min-w-[216px] inline-flex items-center justify-center gap-3 bg-[#0F1A44] hover:bg-[#1C3575] text-white rounded-2xl px-6 py-3.5 transition-all shadow-[0_12px_28px_-8px_rgba(15,26,68,0.3)]"
              >
                <svg className="w-6 h-6 -mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                <div className="flex flex-col items-start text-left leading-tight">
                  <span className="text-[11px] text-white/75 font-medium">Download on the</span>
                  <span className="text-[15px] font-bold tracking-tight">App Store</span>
                </div>
              </button>

              {/* Google Play */}
              <a
                href="https://play.google.com/store/apps/details?id=com.rydex.app&pcampaignid=web_share"
                target="_blank"
                rel="noopener noreferrer"
                className="group w-full sm:w-auto min-w-[216px] inline-flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-[#0F1A44] border border-slate-200 rounded-2xl px-6 py-3.5 transition-all shadow-sm"
              >
                <svg className="w-6 h-6 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.335V3.149c0-.517.224-.998.61-1.335z" />
                  <path fill="#34A853" d="M17.213 8.58l-3.42 3.42L3.61 1.814c.426-.369 1.042-.436 1.577-.129L17.213 8.58z" />
                  <path fill="#FBBC05" d="M20.608 10.525c.523.3.842.86.842 1.475s-.32 1.175-.842 1.475l-3.395 1.945L13.793 12l3.42-3.42 3.395 1.945z" />
                  <path fill="#EA4335" d="M13.793 12l3.42 3.42-12.026 6.895c-.535.307-1.151.24-1.577-.129L13.793 12z" />
                </svg>
                <div className="flex flex-col items-start text-left leading-tight">
                  <span className="text-[11px] text-slate-500 font-medium">Get it on</span>
                  <span className="text-[15px] font-bold tracking-tight">Google Play</span>
                </div>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs text-slate-500 font-medium pt-6 border-t border-slate-200/80 max-w-md mx-auto">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0F1A44]" />
                Escrow protected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                4.9 / 5 rating
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#0F1A44]" />
                24/7 support
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-[#0F1A44] border-t border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="mb-3">
              <CarimLogo variant="dark" showTagline size="md" />
            </div>
            <p className="text-white/55 text-sm leading-relaxed max-w-xs mb-4">
              Roadside automotive assistance marketplace connecting vehicle owners with verified professionals across Nigeria.
            </p>
            <p className="text-white/35 text-xs">© 2026 CARIM · Compellers Mobile Service Limited.</p>
          </div>

          <div>
            <div className="text-white/70 text-xs font-bold uppercase tracking-wider mb-3">Services</div>
            <ul className="space-y-2 text-white/50 text-sm">
              <li>Quick Repair</li>
              <li>Flatbed Towing</li>
              <li>Expert Diagnostics</li>
              <li>Emergency Assist</li>
            </ul>
          </div>

          <div>
            <div className="text-white/70 text-xs font-bold uppercase tracking-wider mb-3">Company</div>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => scrollTo('#how-it-works')} className="text-white/50 hover:text-white transition-colors">
                  How It Works
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#providers')} className="text-white/50 hover:text-white transition-colors">
                  For Providers
                </button>
              </li>
              <li>
                <Link to="/privacy-policy" className="text-white/50 hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-white/50 hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  to="/delete-account"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/15 hover:text-white transition-colors"
                >
                  Delete Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 max-w-6xl mx-auto px-5 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/40">
          <span>Built for Nigeria. Ready for Africa.</span>
          <a href="mailto:info@compellersdigitals.com" className="hover:text-white transition-colors">
            info@compellersdigitals.com
          </a>
        </div>
      </footer>
    </div>
  );
}
