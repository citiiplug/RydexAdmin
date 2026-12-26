import { useState, useEffect, useRef } from 'react';
import {
  MapPin, Zap, Clock, Star, ChevronRight,
  Wrench, Truck, HelpCircle, Phone, Menu, X,
  CheckCircle, ArrowRight, Users, Briefcase, TrendingUp,
  Plus, Minus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import ProviderRegistrationSection from '@/components/features/ProviderRegistrationSection';
import ThemeToggle from '@/components/ThemeToggle';
import appMockup from '@/assets/app-mockup.png';
import providerHero from '@/assets/provider-hero.jpg';
import serviceRepair from '@/assets/service-repair.jpg';
import serviceTowing from '@/assets/service-towing.jpg';
import serviceDiagnostic from '@/assets/service-diagnostic.jpg';
import serviceEmergency from '@/assets/service-emergency.jpg';
import { Link } from 'react-router-dom';

const NAV_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Services', href: '#services' },
  { label: 'For Providers', href: '#providers' },
  { label: 'About', href: '#about' },
];

// Animated counter hook
function useCountUp(target: number, duration = 1800, decimals = 0, prefix = '', suffix = '') {
  const [current, setCurrent] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let startTime: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(parseFloat((eased * target).toFixed(decimals)));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, target, duration, decimals]);

  return { ref, display: `${prefix}${current.toLocaleString('en', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}` };
}

const SERVICES = [
  {
    image: serviceRepair,
    title: 'Quick Repair',
    description: 'Flat tyre, dead battery, overheating — connect with a nearby certified mechanic in minutes.',
    tag: 'Most Popular',
    tagColor: 'bg-amber-500 text-primary-foreground',
  },
  {
    image: serviceTowing,
    title: 'Towing',
    description: 'Vehicle completely immobile? We dispatch a trusted towing provider directly to your location.',
    tag: 'Fast Response',
    tagColor: 'bg-blue-500',
  },
  {
    image: serviceDiagnostic,
    title: 'Not Sure?',
    description: "Describe your symptoms and share a video. Our provider will diagnose and recommend the right service.",
    tag: 'Expert Diagnosis',
    tagColor: 'bg-purple-500',
  },
  {
    image: serviceEmergency,
    title: 'Emergency',
    description: 'Priority dispatch for urgent situations — accidents, breakdowns on highways, and critical failures.',
    tag: 'Priority',
    tagColor: 'bg-red-500',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Describe Your Problem',
    description: 'Open the RYDEX app, select your vehicle, and describe what\'s wrong. Add photos or videos for faster diagnosis.',
  },
  {
    step: '02',
    title: 'Get Matched Instantly',
    description: 'RYDEX matches you with a nearby verified automotive professional based on your problem, location, and urgency.',
  },
  {
    step: '03',
    title: 'Track Your Provider',
    description: 'See your provider\'s real-time location on the map. Get estimated arrival time and live updates.',
  },
  {
    step: '04',
    title: 'Approve & Pay Securely',
    description: 'Review the diagnosis and quote before work begins. Pay securely through the app only when you\'re satisfied.',
  },
];

const PROVIDER_BENEFITS = [
  'Get matched with customers near your location',
  'Verified badge builds customer trust',
  'Transparent earnings — know your payout every time',
  'Flexible hours — work when you want',
  'Rate customers and build your professional reputation',
  'Fast settlements directly to your bank account',
];

const FAQ_ITEMS = [
  {
    category: 'Pricing',
    question: 'How much does RYDEX cost to use?',
    answer: 'RYDEX is completely free to download and use. You only pay for the automotive service you receive. All pricing is transparent — you see the full quote before approving any work. There are no hidden fees, subscription charges, or call-out fees from RYDEX. The service provider sets the cost; RYDEX facilitates the transaction securely.',
  },
  {
    category: 'Pricing',
    question: 'How is the service price determined?',
    answer: 'The service provider submits a diagnosis and quote directly through the RYDEX app. You review the full breakdown — labour, spare parts, and any additional charges — before approving. RYDEX never modifies a provider\'s quote. You are always in control. If you disagree with a quote, you may decline and request a different provider.',
  },
  {
    category: 'Provider Verification',
    question: 'How does RYDEX verify service providers?',
    answer: 'Every provider goes through a multi-step verification process before being listed on RYDEX. This includes identity verification (government-issued ID), business registration (CAC), professional certifications, and bank account verification. Our operations team reviews every application manually. Providers receive a Verified Provider badge only after all documents are confirmed. Unverified providers cannot receive customer jobs.',
  },
  {
    category: 'Provider Verification',
    question: 'Can I choose my own provider?',
    answer: 'RYDEX matches you with the nearest verified provider for your specific problem. You can view the provider\'s profile — including their specialties, rating, completed jobs, and reviews — before they arrive. If you are not comfortable proceeding, you may cancel before work begins.',
  },
  {
    category: 'Payment Security',
    question: 'Is my payment secure on RYDEX?',
    answer: 'Yes. All payments on RYDEX are processed through a secure, verified payment arrangement. Your payment is held securely until you confirm that the service has been completed to your satisfaction. The provider receives their payout only after you confirm the job is done. RYDEX never asks for cash payments directly to providers outside the app.',
  },
  {
    category: 'Payment Security',
    question: 'What payment methods are accepted?',
    answer: 'RYDEX currently supports card payments (Visa, Mastercard), bank transfers, and popular Nigerian payment gateways. All payment methods are processed through our secure in-app payment system. We do not store your full card details on our servers. Payment security is a top priority for RYDEX.',
  },
  {
    category: 'Service Availability',
    question: 'Where is RYDEX available?',
    answer: 'RYDEX is currently available across major Nigerian cities including Lagos, Abuja, Port Harcourt, Enugu, Ibadan, Benin City, Kano, Kaduna, Asaba, and Warri. We are actively expanding to additional cities and states. Provider availability varies by location and time of day. You will be notified if no providers are available in your area.',
  },
  {
    category: 'Service Availability',
    question: 'Is RYDEX available 24 hours a day?',
    answer: 'RYDEX operates around the clock. However, provider availability in your area may vary at night or in less-serviced locations. Emergency requests receive priority dispatch at all times. In areas with lower provider density, response times may be longer during off-peak hours. We are continuously growing our provider network to improve coverage.',
  },
  {
    category: 'Customer Satisfaction',
    question: 'What if I am not satisfied with the service?',
    answer: 'Your satisfaction is protected on RYDEX. Before your payment is released to the provider, you must confirm that the job is complete and satisfactory. If you are not satisfied, you can raise a dispute directly through the app. Our operations team will review the case — including the diagnosis, quote, and provider work — and determine the appropriate resolution, which may include a partial or full refund, corrective work, or provider payout adjustment.',
  },
  {
    category: 'Customer Satisfaction',
    question: 'What happens if the problem reoccurs after the repair?',
    answer: 'If the same problem recurs shortly after a RYDEX service, you should raise a complaint through the app immediately. RYDEX will investigate whether the original work was completed correctly. Providers are accountable for their work quality on the platform. Repeated poor workmanship complaints result in account review and potential suspension of the provider.',
  },
];

const FAQ_CATEGORIES = ['All', 'Pricing', 'Provider Verification', 'Payment Security', 'Service Availability', 'Customer Satisfaction'];

const TESTIMONIALS = [
  {
    name: 'Adaeze O.',
    location: 'Victoria Island, Lagos',
    rating: 5,
    text: 'My tyre burst at 8pm on the expressway. RYDEX sent a provider in under 20 minutes. Absolutely lifesaving service.',
  },
  {
    name: 'Chukwuemeka N.',
    location: 'Wuse II, Abuja',
    rating: 5,
    text: 'Car wouldn\'t start on a Monday morning. RYDEX diagnosed a battery failure, replaced it, and I was at work by 9. Incredible.',
  },
  {
    name: 'Fatima A.',
    location: 'Lekki, Lagos',
    rating: 5,
    text: 'Engine overheating on Ozumba Mbadiwe. Provider arrived, diagnosed a coolant leak, and quoted me before touching anything. Transparent and professional.',
  },
];

// Animated stat component
function AnimatedStat({ value, label, icon: Icon }: { value: string; label: string; icon: React.ComponentType<{ className?: string }> }) {
  // Parse out numeric + suffix from strings like "12,800+", "3,400+", "93.4%", "21 min"
  const numMatch = value.replace(/,/g, '').match(/^([\d.]+)(.*)/);
  const numericTarget = numMatch ? parseFloat(numMatch[1]) : 0;
  const suffix = numMatch ? numMatch[2] : '';
  const decimals = numericTarget % 1 !== 0 ? 1 : 0;

  const { ref, display } = useCountUp(numericTarget, 1800, decimals, '', suffix);

  return (
    <div ref={ref}>
      <div className="text-2xl font-black text-white tabular-nums">{display}</div>
      <div className="text-xs text-white/40 font-medium flex items-center gap-1 mt-0.5">
        <Icon className="w-3 h-3" />{label}
      </div>
    </div>
  );
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [faqCategory, setFaqCategory] = useState('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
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
    <div className="min-h-screen bg-background text-foreground font-sans overflow-x-hidden">

      {/* ── NAVBAR ── */}
      <nav className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'bg-[#11224E]/95 backdrop-blur-md shadow-xl' : 'bg-transparent'
      )}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-black text-sm">RX</span>
            </div>
            <span className="text-white font-black text-xl tracking-tight">RYDEX</span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {[...NAV_LINKS, { label: 'FAQ', href: '#faq' }].map((link) => (
              <button
                key={link.label}
                onClick={() => scrollTo(link.href)}
                className="text-white/70 hover:text-white text-sm font-medium transition-colors"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle className="border-white/20 text-white/80 hover:text-white" />
            <button
              onClick={() => scrollTo('#download')}
              className="bg-amber-500 hover:bg-amber-400 text-primary-foreground text-sm font-bold px-5 py-2 rounded-lg transition-colors"
            >
              Download App
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-white p-2"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {menuOpen && (
          <div className="md:hidden bg-[#11224E]/98 border-t border-white/10 px-6 py-4 space-y-4">
            {[...NAV_LINKS, { label: 'FAQ', href: '#faq' }].map((link) => (
              <button
                key={link.label}
                onClick={() => scrollTo(link.href)}
                className="block text-white/80 hover:text-white text-sm font-medium w-full text-left"
              >
                {link.label}
              </button>
            ))}
            <div className="pt-3 border-t border-white/10 flex flex-col gap-3">
              <ThemeToggle className="w-full justify-start border-white/20 text-white/80" showLabel />
              <button onClick={() => scrollTo('#download')} className="bg-amber-500 text-primary-foreground text-sm font-bold px-4 py-2.5 rounded-lg w-full">
                Download App
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section className="relative min-h-screen bg-[#11224E] flex items-center overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'linear-gradient(rgba(245,158,11,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.3) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }}
        />
        {/* Amber glow */}
        <div className="absolute top-1/3 left-1/4 w-[600px] h-[600px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #F59E0B, transparent 70%)' }}
        />

        <div className="relative max-w-7xl mx-auto px-6 pt-24 pb-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Copy */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 mb-6">
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-amber-400 text-xs font-semibold tracking-wide uppercase">Available Now in Nigeria</span>
            </div>

            <h1 className="text-5xl lg:text-6xl font-black text-white leading-[1.05] mb-6">
              Roadside<br />
              assistance,{' '}
              <span className="text-transparent bg-clip-text"
                style={{ backgroundImage: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
                reimagined.
              </span>
            </h1>

            <p className="text-white/60 text-lg leading-relaxed mb-8 max-w-md">
              Your car breaks down. RYDEX connects you with a verified automotive professional nearby — in minutes, not hours.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-10">
              <button
                onClick={() => scrollTo('#download')}
                className="group flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-white font-bold px-7 py-3.5 rounded-xl text-base transition-all hover:shadow-[0_0_30px_rgba(245,158,11,0.4)]"
              >
                Download Free
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
              <button
                onClick={() => scrollTo('#how-it-works')}
                className="flex items-center justify-center gap-2 border border-white/20 hover:border-white/40 text-white/80 hover:text-white font-semibold px-7 py-3.5 rounded-xl text-base transition-all"
              >
                See How It Works
              </button>
            </div>

            {/* Animated Stats row */}
            <div className="flex flex-wrap gap-6">
              <AnimatedStat value="12800+" label="Active Customers" icon={Users} />
              <AnimatedStat value="3400+" label="Verified Providers" icon={Briefcase} />
              <AnimatedStat value="93.4%" label="Satisfaction Rate" icon={TrendingUp} />
              <AnimatedStat value="21 min" label="Avg Arrival Time" icon={Clock} />
            </div>
          </div>

          {/* Phone Mockup */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative w-64 lg:w-80">
              <img
                src={appMockup}
                alt="RYDEX App"
                className="w-full rounded-[2.5rem] shadow-2xl"
                style={{ boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 60px rgba(245,158,11,0.15)' }}
              />
              {/* Floating badges */}
              <div className="absolute -left-12 top-20 bg-white rounded-2xl px-4 py-3 shadow-2xl flex items-center gap-3 w-48">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-900">Provider Found</div>
                  <div className="text-[11px] text-gray-500">Arriving in 18 min</div>
                </div>
              </div>
              <div className="absolute -right-8 bottom-32 bg-white rounded-2xl px-4 py-3 shadow-2xl flex items-center gap-3 w-44">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-900">4.9 / 5</div>
                  <div className="text-[11px] text-gray-500">Provider Rating</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L1440 80L1440 40C1200 80 960 0 720 40C480 80 240 0 0 40L0 80Z" fill="hsl(var(--background))" />
          </svg>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 mb-4">
              <span className="text-amber-600 text-xs font-bold uppercase tracking-wide">Simple. Fast. Reliable.</span>
            </div>
            <h2 className="text-4xl font-black text-gray-900 mb-4">How RYDEX Works</h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              From breakdown to back on the road — the entire process is managed through the RYDEX app with full transparency at every step.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.step} className="relative">
                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-amber-200 to-transparent z-0" style={{ width: 'calc(100% - 4rem)' }} />
                )}
                <div className="relative z-10">
                  <div className="text-6xl font-black text-amber-100 leading-none mb-4">{step.step}</div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section id="services" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-900 mb-4">Every Roadside Situation, Covered</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Whether you know exactly what's wrong or have no idea — RYDEX has a service for it.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SERVICES.map((service) => (
              <div
                key={service.title}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-amber-200 hover:shadow-xl transition-all group"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  {/* Tag */}
                  <span className={cn('absolute top-3 left-3 text-[10px] font-bold text-white px-2.5 py-1 rounded-full', service.tagColor)}>
                    {service.tag}
                  </span>
                </div>
                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{service.title}</h3>
                  <p className="text-gray-500 leading-relaxed text-sm">{service.description}</p>
                  <div className="mt-4 flex items-center gap-1 text-amber-600 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                    Learn more <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-900 mb-4">What Customers Are Saying</h2>
            <p className="text-gray-500 text-lg">Real stories from real RYDEX customers across Nigeria.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="bg-gray-50 rounded-2xl p-7 border border-gray-100">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-amber-500 fill-amber-500" />
                  ))}
                </div>
                <p className="text-gray-700 leading-relaxed mb-5 text-sm">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">{t.name}</div>
                    <div className="text-xs text-gray-400 flex items-center gap-1">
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
      <section id="faq" className="py-24 bg-gray-50">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 mb-4">
              <span className="text-amber-600 text-xs font-bold uppercase tracking-wide">Frequently Asked Questions</span>
            </div>
            <h2 className="text-4xl font-black text-gray-900 mb-4">Everything You Need to Know</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Got questions about RYDEX? We have answers to the most common ones right here.
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {FAQ_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => { setFaqCategory(cat); setOpenFaq(null); }}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  faqCategory === cat
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-200'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-amber-300 hover:text-amber-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Accordion */}
          <div className="space-y-3">
            {filteredFaqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={i}
                  className={`bg-white rounded-2xl border-2 transition-all duration-200 overflow-hidden ${
                    isOpen ? 'border-amber-300 shadow-md shadow-amber-50' : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <button
                    className="w-full flex items-center justify-between px-6 py-5 text-left gap-4"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 flex-shrink-0 mt-0.5">
                        {faq.category}
                      </span>
                      <span className="font-semibold text-gray-900 text-base leading-snug">{faq.question}</span>
                    </div>
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isOpen ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6">
                      <div className="border-t border-amber-100 pt-4">
                        <p className="text-gray-600 leading-relaxed text-[15px]">{faq.answer}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Still have questions */}
          <div className="mt-12 text-center bg-white rounded-2xl border-2 border-dashed border-amber-200 p-8">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center mx-auto mb-4">
              <HelpCircle className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Still have questions?</h3>
            <p className="text-gray-500 text-sm mb-5 max-w-xs mx-auto">Our support team is available around the clock to help with anything not covered here.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="mailto:support@rydex.ng" className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-white font-bold px-6 py-3 rounded-xl text-sm transition-all">
                <Phone className="w-4 h-4" /> Contact Support
              </a>
              <button onClick={() => scrollTo('#download')} className="inline-flex items-center justify-center gap-2 border-2 border-gray-200 hover:border-amber-300 text-gray-700 hover:text-amber-600 font-semibold px-6 py-3 rounded-xl text-sm transition-all">
                Download the App
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOR PROVIDERS ── */}
      <section id="providers" className="py-24 bg-[#11224E] relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img src={providerHero} alt="Provider" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#11224E] via-[#11224E]/90 to-[#11224E]/60" />

        <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 mb-6">
              <Wrench className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-amber-400 text-xs font-bold uppercase tracking-wide">For Automotive Professionals</span>
            </div>
            <h2 className="text-4xl font-black text-white mb-5 leading-tight">
              Turn your skills<br />into steady income.
            </h2>
            <p className="text-white/60 text-lg leading-relaxed mb-8">
              Join thousands of verified mechanics, towing operators, and automotive specialists earning consistently on the RYDEX platform.
            </p>
            <button
              onClick={() => scrollTo('#provider-register')}
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white font-bold px-7 py-3.5 rounded-xl text-base transition-all hover:shadow-[0_0_30px_rgba(245,158,11,0.4)]"
            >
              Register as a Provider <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {PROVIDER_BENEFITS.map((benefit, i) => (
              <div key={i} className="flex items-start gap-3 bg-white/5 rounded-xl px-5 py-4 border border-white/10 hover:border-amber-500/30 transition-colors">
                <CheckCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <span className="text-white/80 text-sm font-medium">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProviderRegistrationSection />

      {/* ── DOWNLOAD ── */}
      <section id="download" className="py-24 bg-background">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 mb-6">
            <Phone className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-amber-600 text-xs font-bold uppercase tracking-wide">Download RYDEX</span>
          </div>
          <h2 className="text-5xl font-black text-gray-900 mb-5 leading-tight">
            Ready when your car isn't.
          </h2>
          <p className="text-gray-500 text-xl mb-10 max-w-xl mx-auto leading-relaxed">
            Download RYDEX free on iOS and Android. Verified providers. Transparent pricing. Secure payments.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            {/* App Store */}
            <button className="group flex items-center gap-4 bg-gray-900 hover:bg-gray-800 text-white rounded-2xl px-7 py-4 transition-all hover:shadow-xl min-w-[200px] justify-center">
              <svg className="w-8 h-8 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
              </svg>
              <div className="text-left">
                <div className="text-[10px] text-white/60 font-medium">Download on the</div>
                <div className="text-base font-bold">App Store</div>
              </div>
            </button>

            {/* Google Play */}
            <button className="group flex items-center gap-4 bg-gray-900 hover:bg-gray-800 text-white rounded-2xl px-7 py-4 transition-all hover:shadow-xl min-w-[200px] justify-center">
              <svg className="w-8 h-8 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 20.5v-17c0-.83.94-1.3 1.6-.8l14 8.5c.6.37.6 1.23 0 1.6l-14 8.5c-.66.5-1.6.03-1.6-.8z" opacity=".9"/>
                <path d="M3 20.5v-17c0-.83.94-1.3 1.6-.8l7 4.24-7 8.56-1.6-15zm0 0" fill="none"/>
                <path d="M11.6 12L3.6 3.7l10 6.06-2 2.24zM11.6 12l-2 2.24 10 6.06-8-8.3z" opacity=".5"/>
              </svg>
              <div className="text-left">
                <div className="text-[10px] text-white/60 font-medium">Get it on</div>
                <div className="text-base font-bold">Google Play</div>
              </div>
            </button>
          </div>

          <p className="text-gray-400 text-sm">Free to download. No subscription fees. Pay only for services.</p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-[#11224E] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-white font-black text-sm">RX</span>
              </div>
              <span className="text-white font-black text-xl tracking-tight">RYDEX</span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed max-w-xs mb-5">
              Roadside automotive assistance marketplace connecting vehicle owners with verified automotive professionals across Nigeria.
            </p>
            <p className="text-white/25 text-xs">© 2026 RYDEX. All rights reserved.</p>
          </div>

          <div>
            <div className="text-white/60 text-xs font-bold uppercase tracking-wider mb-4">Services</div>
            <ul className="space-y-2">
              {['Quick Repair', 'Towing', 'Diagnostics', 'Emergency Assist', 'Fuel Delivery'].map((item) => (
                <li key={item}>
                  <span className="text-white/40 hover:text-white/70 text-sm cursor-pointer transition-colors">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-white/60 text-xs font-bold uppercase tracking-wider mb-4">Company</div>
            <ul className="space-y-2">
              {[
                { label: 'About RYDEX', href: '#about' },
                { label: 'For Providers', href: '#providers' },
                { label: 'Safety', href: '#faq' },
                { label: 'Privacy Policy', href: '/privacy-policy' },
                { label: 'Terms of Service', href: '/privacy-policy' },
              ].map((item) => (
                <li key={item.label}>
                  {item.href.startsWith('/') ? (
                    <Link to={item.href} className="text-white/40 hover:text-white/70 text-sm cursor-pointer transition-colors">
                      {item.label}
                    </Link>
                  ) : (
                    <button onClick={() => scrollTo(item.href)} className="text-white/40 hover:text-white/70 text-sm cursor-pointer transition-colors">
                      {item.label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-white/25 text-xs">Built for Nigeria. Ready for Africa.</p>
          <div className="flex items-center gap-1 text-white/20 text-xs">
            <Phone className="w-3 h-3" />
            <span>support@rydex.ng</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
