import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin, Zap, Shield, Clock, Star, ChevronRight,
  Wrench, Truck, HelpCircle, Phone, Menu, X,
  CheckCircle, ArrowRight, Users, Briefcase, TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import appMockup from '@/assets/app-mockup.png';
import providerHero from '@/assets/provider-hero.jpg';

const NAV_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Services', href: '#services' },
  { label: 'For Providers', href: '#providers' },
  { label: 'About', href: '#about' },
];

const STATS = [
  { value: '12,800+', label: 'Active Customers', icon: Users },
  { value: '3,400+', label: 'Verified Providers', icon: Briefcase },
  { value: '93.4%', label: 'Satisfaction Rate', icon: TrendingUp },
  { value: '21 min', label: 'Avg Arrival Time', icon: Clock },
];

const SERVICES = [
  {
    icon: Wrench,
    title: 'Quick Repair',
    description: 'Flat tyre, dead battery, overheating — connect with a nearby certified mechanic in minutes.',
    color: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-50',
  },
  {
    icon: Truck,
    title: 'Towing',
    description: 'Vehicle completely immobile? We dispatch a trusted towing provider directly to your location.',
    color: 'from-blue-500 to-indigo-500',
    bg: 'bg-blue-50',
  },
  {
    icon: HelpCircle,
    title: 'Not Sure?',
    description: "Describe your symptoms and share a video. Our provider will diagnose and recommend the right service.",
    color: 'from-purple-500 to-violet-500',
    bg: 'bg-purple-50',
  },
  {
    icon: Zap,
    title: 'Emergency',
    description: 'Priority dispatch for urgent situations — accidents, breakdowns on highways, and critical failures.',
    color: 'from-red-500 to-rose-500',
    bg: 'bg-red-50',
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

export default function Landing() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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

  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden">

      {/* ── NAVBAR ── */}
      <nav className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'bg-[#0d1117]/95 backdrop-blur-md shadow-xl' : 'bg-transparent'
      )}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <span className="text-white font-black text-sm">RX</span>
            </div>
            <span className="text-white font-black text-xl tracking-tight">RYDEX</span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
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
            <button
              onClick={() => navigate('/login')}
              className="text-amber-400 hover:text-amber-300 text-sm font-semibold transition-colors border border-amber-500/30 hover:border-amber-400/60 px-4 py-2 rounded-lg"
            >
              Admin Portal
            </button>
            <button
              onClick={() => scrollTo('#download')}
              className="bg-amber-500 hover:bg-amber-400 text-white text-sm font-bold px-5 py-2 rounded-lg transition-colors"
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
          <div className="md:hidden bg-[#0d1117]/98 border-t border-white/10 px-6 py-4 space-y-4">
            {NAV_LINKS.map((link) => (
              <button
                key={link.label}
                onClick={() => scrollTo(link.href)}
                className="block text-white/80 hover:text-white text-sm font-medium w-full text-left"
              >
                {link.label}
              </button>
            ))}
            <div className="pt-3 border-t border-white/10 flex flex-col gap-3">
              <button onClick={() => navigate('/login')} className="text-amber-400 text-sm font-semibold text-left">
                Admin Portal →
              </button>
              <button onClick={() => scrollTo('#download')} className="bg-amber-500 text-white text-sm font-bold px-4 py-2.5 rounded-lg w-full">
                Download App
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section className="relative min-h-screen bg-[#0d1117] flex items-center overflow-hidden">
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
                style={{ backgroundImage: 'linear-gradient(135deg, #F59E0B, #EF4444)' }}>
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

            {/* Stats row */}
            <div className="flex flex-wrap gap-6">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl font-black text-white">{stat.value}</div>
                  <div className="text-xs text-white/40 font-medium">{stat.label}</div>
                </div>
              ))}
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
            <path d="M0 80L1440 80L1440 40C1200 80 960 0 720 40C480 80 240 0 0 40L0 80Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 bg-white">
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
                className="bg-white rounded-2xl p-8 border border-gray-100 hover:border-amber-200 hover:shadow-lg transition-all group"
              >
                <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center mb-5', service.bg)}>
                  <service.icon className="w-7 h-7"
                    style={{ color: service.color.includes('amber') ? '#F59E0B' : service.color.includes('blue') ? '#3B82F6' : service.color.includes('purple') ? '#8B5CF6' : '#EF4444' }}
                  />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{service.title}</h3>
                <p className="text-gray-500 leading-relaxed">{service.description}</p>
                <div className="mt-5 flex items-center gap-1 text-amber-600 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  Learn more <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 bg-white">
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

      {/* ── FOR PROVIDERS ── */}
      <section id="providers" className="py-24 bg-[#0d1117] relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img src={providerHero} alt="Provider" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d1117] via-[#0d1117]/90 to-[#0d1117]/60" />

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
              onClick={() => scrollTo('#download')}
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

      {/* ── DOWNLOAD ── */}
      <section id="download" className="py-24 bg-white">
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
      <footer className="bg-[#0d1117] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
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
              {['About RYDEX', 'For Providers', 'Safety', 'Privacy Policy', 'Terms of Service'].map((item) => (
                <li key={item}>
                  <span className="text-white/40 hover:text-white/70 text-sm cursor-pointer transition-colors">{item}</span>
                </li>
              ))}
              <li>
                <button
                  onClick={() => navigate('/login')}
                  className="text-amber-400/70 hover:text-amber-400 text-sm transition-colors flex items-center gap-1"
                >
                  Admin Portal <ChevronRight className="w-3 h-3" />
                </button>
              </li>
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
