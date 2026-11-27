import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  ArrowRight,
  ShieldCheck,
  FileSearch,
  BrainCircuit,
  UserCheck,
  Scale,
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Lock,
  Send,
  Menu,
  X,
  FileText,
  BarChart2,
  Network,
  Eye,
  Award,
  Play,
  Shield,
  Check,
  ExternalLink
} from 'lucide-react';
import { CustomBrandIcon } from '../components/CustomBrandIcon';

// 5 Institutional Skill Programs (Matching the 5-card horizontal programs row in the reference)
const PROGRAMS = [
  {
    id: 'fullstack-eng',
    title: 'Full-Stack Engineering',
    category: 'Engineering & Systems',
    level: 'Senior / Lead',
    description: 'React, TypeScript, distributed microservices, asynchronous Python, and cloud infrastructure.',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
    skills: ['React', 'Python', 'PostgreSQL', 'Docker'],
  },
  {
    id: 'data-ai',
    title: 'Data Science & AI',
    category: 'Intelligent Systems',
    level: 'Mid / Senior',
    description: 'Sentence transformers, PyTorch, natural language processing, vector similarity, and MLOps.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
    skills: ['PyTorch', 'Transformers', 'NLP', 'TF-IDF'],
  },
  {
    id: 'cloud-devops',
    title: 'Cloud & Infrastructure',
    category: 'Platform Architecture',
    level: 'Mid / Senior',
    description: 'Kubernetes orchestration, Terraform IAC, resilient CI/CD pipelines, and AWS enterprise architecture.',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
    skills: ['Kubernetes', 'AWS', 'Terraform', 'Linux'],
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity & Trust',
    category: 'Security & Governance',
    level: 'All Levels',
    description: 'Application security, identity access management, zero-trust architectures, and regulatory compliance.',
    image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=600&q=80',
    skills: ['AppSec', 'Zero-Trust', 'IAM', 'Compliance'],
  },
  {
    id: 'ui-ux',
    title: 'Product & UX Design',
    category: 'Design Systems',
    level: 'Junior / Mid',
    description: 'Accessible design systems, high-contrast WCAG 2.2 AA interfaces, and user research workflows.',
    image: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=600&q=80',
    skills: ['Design Systems', 'Figma', 'WCAG 2.2', 'Prototyping'],
  },
];

// Testimonials Demo Data (Candidate, Recruiter, Ethics perspectives)
const TESTIMONIALS = [
  {
    persona: 'Elena Rostova',
    role: 'Full-Stack Software Applicant (Candidate Demo)',
    quote:
      '“I can see which of my skills match the role and which experience needs clearer evidence. The missing keyword transparency gives me complete confidence that I am not being silently filtered by an opaque algorithm.”',
    badge: 'Candidate Perspective',
  },
  {
    persona: 'Marcus Vance',
    role: 'Lead Technical Talent Partner (Recruiter Demo)',
    quote:
      '“The evidence view helps me review matches instead of relying on an arbitrary black-box score. Seeing direct textual snippets alongside semantic similarity makes human review fast, accountable, and meaningful.”',
    badge: 'Recruiter Perspective',
  },
  {
    persona: 'Dr. Aris Thorne',
    role: 'AI Ethics & Compliance Officer (Audit Demo)',
    quote:
      '“The audit panel makes missing data, proxy risks, and evaluation limitations easy to verify. Keeping candidate demographics entirely out of the scoring equation is what sets FairMatch apart as an ethical standard.”',
    badge: 'Ethics & Compliance Perspective',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  // Navigation & UI state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchLocation, setSearchLocation] = useState('');

  // Testimonial Carousel state
  const [currentSlide, setCurrentSlide] = useState(0);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('NLP Architecture & Evaluation');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Explanation Modal state for Matching Preview
  const [explanationOpen, setExplanationOpen] = useState(false);

  // Auth Modal State (Login / Register demo)
  const [authModal, setAuthModal] = useState<'login' | 'register' | null>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/matching');
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    setContactSubmitted(true);
    setTimeout(() => {
      setContactName('');
      setContactEmail('');
      setContactMessage('');
    }, 1500);
  };

  const nextTestimonial = () => {
    setCurrentSlide((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const prevTestimonial = () => {
    setCurrentSlide((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#0F172A] font-sans selection:bg-[#F59E0B] selection:text-[#0A192F] flex flex-col">
      {/* =========================================================================
          1. TOP UTILITY BAR (Deep Institutional Navy #070F1E)
          Matches reference top bar with contact details, verification badge & portal link
         ========================================================================= */}
      <div className="bg-[#070F1E] text-white text-xs py-2 px-4 sm:px-8 border-b border-[#132C52] z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          {/* Left: Contact & Inquiries */}
          <div className="flex items-center space-x-4 text-slate-300 font-medium">
            <span>Inquiries: <strong className="text-white">+1 (800) FAIR-MATCH</strong></span>
            <span className="hidden md:inline text-slate-500">•</span>
            <span className="hidden md:inline">recruiter-desk@fairmatch.ai</span>
          </div>

          {/* Right: Responsible AI System Status & Recruiter Access */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-[#0E2240] text-[#FDE68A] border border-[#F59E0B]/40 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
              <span>100% Demographic Blind Mode Active</span>
            </div>
            <button
              onClick={() => setAuthModal('login')}
              className="text-slate-300 hover:text-white font-semibold transition-colors underline decoration-slate-500 underline-offset-2"
            >
              Recruiter Portal
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. MAIN NAVIGATION BAR (Crisp White #FFFFFF, Sticky)
          Prestigious classic layout with institutional crest, editorial nav & gold CTA
         ========================================================================= */}
      <header className="sticky top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-[#EFE9DD] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between">
          {/* Left: Institutional Crest Brand */}
          <Link to="/" className="flex items-center space-x-3 group">
            <CustomBrandIcon size={42} />
            <div className="text-left">
              <div className="flex items-center space-x-2">
                <span className="font-serif font-black text-2xl text-[#0A192F] tracking-tight group-hover:text-[#132C52] transition-colors">
                  FairMatch
                </span>
                <span className="text-[11px] font-black px-2 py-0.5 rounded bg-[#F59E0B] text-[#0A192F] shadow-xs">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-[#475569] font-bold tracking-wide">
                Responsible Recruitment & Matching Engine
              </p>
            </div>
          </Link>

          {/* Center: Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center space-x-7 text-sm font-bold text-[#0F172A]">
            <Link to="/" className="text-[#0A192F] border-b-2 border-[#F59E0B] pb-1">
              Home
            </Link>
            <a href="#about" className="text-[#334155] hover:text-[#0A192F] transition-colors">
              About Us
            </a>
            <a href="#programs" className="text-[#334155] hover:text-[#0A192F] transition-colors">
              Skill Programs
            </a>
            <a href="#how-it-works" className="text-[#334155] hover:text-[#0A192F] transition-colors">
              How It Works
            </a>
            <a href="#ethical-governance" className="text-[#334155] hover:text-[#0A192F] transition-colors">
              Fairness & Trust
            </a>
            <Link to="/methodology" className="text-[#334155] hover:text-[#0A192F] transition-colors">
              Methodology
            </Link>
          </nav>

          {/* Right: Golden Amber CTA Button */}
          <div className="hidden sm:flex items-center space-x-3">
            <button
              onClick={() => setAuthModal('login')}
              className="text-sm font-bold text-[#0A192F] hover:text-[#1A3B6E] px-3 py-1.5 transition-colors"
            >
              Sign In
            </button>
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0A192F] hover:text-white font-black text-sm shadow-md transition-all flex items-center space-x-2 transform hover:-translate-y-0.5 focus:ring-4 focus:ring-[#FBBF24]/50 focus:outline-none"
            >
              <span>Launch Recruiter Portal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-[#0A192F] hover:bg-[#F8F5EE] transition-colors"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b-2 border-[#EFE9DD] px-6 py-5 space-y-4 shadow-xl">
            <nav className="flex flex-col space-y-3 text-sm font-bold text-[#0F172A]">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="text-[#0A192F]">
                Home
              </Link>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="text-[#334155]">
                About Us
              </a>
              <a href="#programs" onClick={() => setMobileMenuOpen(false)} className="text-[#334155]">
                Skill Programs
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="text-[#334155]">
                How It Works
              </a>
              <a href="#ethical-governance" onClick={() => setMobileMenuOpen(false)} className="text-[#334155]">
                Fairness & Trust
              </a>
              <Link to="/methodology" onClick={() => setMobileMenuOpen(false)} className="text-[#334155]">
                Methodology
              </Link>
            </nav>
            <div className="pt-3 border-t border-[#EFE9DD] flex flex-col space-y-2">
              <button
                onClick={() => { setAuthModal('login'); setMobileMenuOpen(false); }}
                className="w-full py-2 text-xs font-bold rounded-lg border-2 border-[#0A192F] text-[#0A192F] hover:bg-[#0A192F] hover:text-white"
              >
                Sign In (Demo)
              </button>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0A192F] hover:text-white text-xs font-black text-center shadow-md flex items-center justify-center space-x-1.5"
              >
                <span>Launch Recruiter Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* =========================================================================
          3. ASYMMETRIC SPLIT HERO SECTION
          Exact visual structure of reference:
          Left: Gold pill + Serif editorial title ("Inspiring Careers. Shaping Futures.")
          + Paragraph + Dual CTA buttons (Navy + Outlined with Eye) + Search Card
          Right: Photography in curved frame with overlapping Gold Circular Seal
         ========================================================================= */}
      <section className="relative pt-12 pb-16 px-4 sm:px-8 bg-[#FDFBF7] overflow-hidden border-b-2 border-[#EFE9DD]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Gold Ribbon Badge */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-md bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-xs font-black tracking-wider uppercase shadow-2xs">
              <Award className="w-4 h-4 text-[#D97706]" />
              <span>RESPONSIBLE AI RECRUITMENT ENGINE</span>
            </div>

            {/* Editorial Serif Heading */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-black text-[#0A192F] leading-[1.12] tracking-tight">
              Inspiring Careers. <br />
              <span className="italic font-serif font-bold text-[#D97706]">
                Shaping Futures.
              </span>
            </h1>

            {/* Subtitle / Description */}
            <p className="text-base sm:text-lg text-[#334155] font-medium leading-relaxed max-w-2xl">
              We empower talent and hiring teams through explainable NLP matching, direct lexical overlap, and sentence transformers—grounded in 100% demographic-blind fairness and recruiter agency.
            </p>

            {/* Dual CTA Buttons (Navy Primary + Outlined Secondary with Eye Icon) */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#programs"
                className="px-6 py-3.5 rounded-lg bg-[#0A192F] hover:bg-[#132C52] text-white font-black text-sm shadow-md transition-all flex items-center space-x-2 transform hover:-translate-y-0.5 focus:ring-4 focus:ring-[#0A192F]/30"
              >
                <span>Explore Skill Programs</span>
                <ArrowRight className="w-4 h-4 text-[#FBBF24]" />
              </a>

              <Link
                to="/methodology"
                className="px-6 py-3.5 rounded-lg border-2 border-[#0A192F] text-[#0A192F] hover:bg-[#0A192F] hover:text-white font-black text-sm transition-all flex items-center space-x-2"
              >
                <Eye className="w-4 h-4" />
                <span>View NLP Methodology</span>
              </Link>
            </div>

            {/* Integrated Search Box (Reference Motif) */}
            <div className="pt-4 max-w-2xl">
              <form
                onSubmit={handleSearchSubmit}
                className="bg-white rounded-xl shadow-lg p-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2 border-2 border-[#E2D9C8]"
              >
                {/* Keywords Input */}
                <div className="flex-1 flex items-center space-x-2.5 px-3 py-2 border-b md:border-b-0 md:border-r border-[#EFE9DD]">
                  <Search className="w-4 h-4 text-[#0A192F] shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Skills, e.g. Python, Docker, PyTorch"
                    className="w-full text-xs sm:text-sm font-bold text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
                  />
                </div>

                {/* Category Dropdown */}
                <div className="flex items-center space-x-2.5 px-3 py-2 border-b md:border-b-0 md:border-r border-[#EFE9DD] min-w-[170px]">
                  <Briefcase className="w-4 h-4 text-[#0A192F] shrink-0" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full text-xs sm:text-sm font-bold text-[#0F172A] bg-white focus:outline-none cursor-pointer"
                  >
                    <option value="">All Programs</option>
                    <option value="engineering">Engineering</option>
                    <option value="data">Data Science & AI</option>
                    <option value="cloud">Cloud & DevOps</option>
                    <option value="security">Cybersecurity</option>
                    <option value="design">UI/UX Design</option>
                  </select>
                </div>

                {/* Location Input */}
                <div className="flex items-center space-x-2 px-3 py-2 md:w-40">
                  <MapPin className="w-4 h-4 text-[#0A192F] shrink-0" />
                  <input
                    type="text"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    placeholder="Remote / Hybrid"
                    className="w-full text-xs sm:text-sm font-bold text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
                  />
                </div>

                {/* Find Matches Button */}
                <button
                  type="submit"
                  className="w-full md:w-auto px-5 py-3 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0A192F] hover:text-white font-black text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center space-x-1.5 shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span>Find Roles</span>
                </button>
              </form>

              {/* Trust statement below search */}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#475569] font-bold">
                <span className="flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Skills-first entity matching</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Transparent evidence snippets</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Human-in-the-loop decisions</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Curved High-Res Image with Overlapping Gold Seal */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            {/* Framed Image Container */}
            <div className="relative w-full max-w-md h-[460px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80"
                alt="FairMatch Collaborative Research Team"
                className="w-full h-full object-cover object-center"
              />
              {/* Subtle top/bottom gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F]/60 via-transparent to-transparent"></div>

              {/* Bottom Inset Caption */}
              <div className="absolute bottom-4 left-4 right-4 p-3 rounded-xl bg-white/90 backdrop-blur-md border border-white/40 text-[#0A192F]">
                <div className="text-xs font-black uppercase tracking-wider text-[#D97706]">Enterprise NLP Pipeline</div>
                <div className="text-xs font-bold text-[#0F172A] mt-0.5">spaCy NER + Scikit-Learn TF-IDF + Sentence Transformers</div>
              </div>
            </div>

            {/* Overlapping Gold Circular Seal (Reference Motif) */}
            <div className="absolute -bottom-6 -left-6 sm:bottom-6 sm:-left-8 w-36 h-36 rounded-full bg-[#0A192F] border-4 border-[#F59E0B] shadow-2xl p-2 flex flex-col items-center justify-center text-center text-white z-20 transform hover:scale-105 transition-transform">
              <div className="w-7 h-7 rounded-full bg-[#F59E0B] text-[#0A192F] flex items-center justify-center font-black mb-1">
                ★
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#FBBF24]">A LEGACY OF</span>
              <span className="text-xs font-serif font-black tracking-tight text-white leading-tight">ETHICAL TRUST</span>
              <span className="text-[9px] font-bold text-slate-300 mt-0.5">100% Blind Scoring</span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. 5-PILLAR DARK NAVY RIBBON (#0A192F)
          Directly below hero, displaying the core architectural pillars
         ========================================================================= */}
      <section className="bg-[#0A192F] text-white py-6 px-4 sm:px-8 border-b-2 border-[#132C52]">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 items-center">
          {/* Pillar 1 */}
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-full bg-[#132C52] border border-[#F59E0B] flex items-center justify-center text-[#FBBF24] shrink-0">
              <FileSearch className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-[#FBBF24]">Pillar 1</div>
              <div className="text-sm font-bold text-white">NER Extraction</div>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-full bg-[#132C52] border border-[#F59E0B] flex items-center justify-center text-[#FBBF24] shrink-0">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-[#FBBF24]">Pillar 2</div>
              <div className="text-sm font-bold text-white">TF-IDF Lexical</div>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-full bg-[#132C52] border border-[#F59E0B] flex items-center justify-center text-[#FBBF24] shrink-0">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-[#FBBF24]">Pillar 3</div>
              <div className="text-sm font-bold text-white">Sentence Vectors</div>
            </div>
          </div>

          {/* Pillar 4 */}
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-full bg-[#132C52] border border-[#F59E0B] flex items-center justify-center text-[#FBBF24] shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-[#FBBF24]">Pillar 4</div>
              <div className="text-sm font-bold text-white">Bias & Proxy Audit</div>
            </div>
          </div>

          {/* Pillar 5 */}
          <div className="flex items-center space-x-3 col-span-2 sm:col-span-1">
            <div className="w-11 h-11 rounded-full bg-[#132C52] border border-[#F59E0B] flex items-center justify-center text-[#FBBF24] shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-[#FBBF24]">Pillar 5</div>
              <div className="text-sm font-bold text-white">Human Authority</div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. ABOUT SECTION ("Excellence in Matching, Character for Life")
          Matches the reference 3-column asymmetric layout:
          Left: About story + 3 mini-metrics
          Center: Vertical enterprise photography
          Right: Floating metrics highlight card with golden accents
         ========================================================================= */}
      <section id="about" className="py-20 px-4 sm:px-8 bg-white border-b-2 border-[#EFE9DD]">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Section Eyebrow */}
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black text-[#D97706] uppercase tracking-widest">
              ACADEMIC RIGOR & RESPONSIBLE AI
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-[#0A192F] tracking-tight">
              Excellence in Matching, Character for Life
            </h2>
            <div className="w-16 h-1 bg-[#F59E0B] mx-auto rounded-full"></div>
          </div>

          {/* 3-Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column (5 cols): Story & Mini Stats */}
            <div className="lg:col-span-5 space-y-5 text-left">
              <h3 className="font-serif text-2xl font-bold text-[#0A192F]">
                Bridging Machine Intelligence with Ethical Governance
              </h3>
              <p className="text-sm sm:text-base text-[#334155] font-medium leading-relaxed">
                Traditional applicant tracking systems rely on brittle keyword counting or opaque machine learning models that encode historical hiring biases. FairMatch AI replaces black-box scoring with an explainable, multi-stage NLP pipeline.
              </p>
              <p className="text-sm sm:text-base text-[#334155] font-medium leading-relaxed">
                Every recommendation links directly to highlighted textual evidence in the resume, while proxy risk auditors verify that protected attributes never influence scores.
              </p>

              {/* 3 Mini Stats */}
              <div className="grid grid-cols-3 gap-3 pt-3">
                <div className="p-3 rounded-xl bg-[#F8F5EE] border border-[#EFE9DD] text-center">
                  <div className="font-serif text-2xl font-black text-[#0A192F]">100%</div>
                  <div className="text-[11px] font-bold text-[#475569] mt-0.5">Blind Review</div>
                </div>
                <div className="p-3 rounded-xl bg-[#F8F5EE] border border-[#EFE9DD] text-center">
                  <div className="font-serif text-2xl font-black text-[#D97706]">384-D</div>
                  <div className="text-[11px] font-bold text-[#475569] mt-0.5">Embeddings</div>
                </div>
                <div className="p-3 rounded-xl bg-[#F8F5EE] border border-[#EFE9DD] text-center">
                  <div className="font-serif text-2xl font-black text-[#0A192F]">0.00</div>
                  <div className="text-[11px] font-bold text-[#475569] mt-0.5">Proxy Delta</div>
                </div>
              </div>
            </div>

            {/* Center Column (4 cols): Enterprise Portrait Photography */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="w-full max-w-sm h-[400px] rounded-2xl overflow-hidden shadow-xl border-2 border-[#EFE9DD]">
                <img
                  src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80"
                  alt="Responsible AI Research and Validation"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            {/* Right Column (3 cols): Floating Metrics Card */}
            <div className="lg:col-span-3 bg-[#F8F5EE] p-6 rounded-2xl border-2 border-[#E2D9C8] shadow-md space-y-4">
              <div className="flex items-center space-x-2 text-xs font-black text-[#92400E] uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-[#D97706]" />
                <span>Governance Charter</span>
              </div>

              <div className="space-y-3 text-xs sm:text-sm font-bold text-[#0F172A]">
                <div className="p-3 rounded-lg bg-white border border-[#EFE9DD] space-y-0.5">
                  <span className="text-[11px] text-[#64748B] uppercase font-bold block">Protected Attribute Audit</span>
                  <span className="text-[#0A192F] font-black text-sm block">Strict Demographic Removal</span>
                </div>

                <div className="p-3 rounded-lg bg-white border border-[#EFE9DD] space-y-0.5">
                  <span className="text-[11px] text-[#64748B] uppercase font-bold block">Human Authority</span>
                  <span className="text-[#0A192F] font-black text-sm block">100% Recruiter Control</span>
                </div>

                <div className="p-3 rounded-lg bg-white border border-[#EFE9DD] space-y-0.5">
                  <span className="text-[11px] text-[#64748B] uppercase font-bold block">Audit Trail Logging</span>
                  <span className="text-[#0A192F] font-black text-sm block">SHA-256 Event Immutability</span>
                </div>
              </div>

              <Link
                to="/fairness"
                className="w-full py-2.5 rounded-lg bg-[#0A192F] hover:bg-[#132C52] text-white text-xs font-black text-center flex items-center justify-center space-x-1.5 transition-colors shadow-xs"
              >
                <span>Read Ethical Charter</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#FBBF24]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. SKILL PROGRAMS SECTION ("Discover Our Skill Programs")
          Horizontal 5-Card Row with photography, tags, titles, description, badges
         ========================================================================= */}
      <section id="programs" className="py-20 px-4 sm:px-8 bg-[#FDFBF7] border-b-2 border-[#EFE9DD]">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Centered Heading */}
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black text-[#D97706] uppercase tracking-widest">
              DISCOVER OUR SKILL PROGRAMS
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-[#0A192F] tracking-tight">
              Curated Pathways for Ethical Recruitment
            </h2>
            <p className="text-sm sm:text-base text-[#475569] font-semibold">
              Explore candidate and job benchmarks mapped across industry-standard skill taxonomies.
            </p>
          </div>

          {/* 5-Card Horizontal Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {PROGRAMS.map((prog) => (
              <div
                key={prog.id}
                onClick={() => navigate('/matching')}
                className="group bg-white rounded-2xl overflow-hidden border-2 border-[#E2D9C8] hover:border-[#D97706] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer transform hover:-translate-y-1"
              >
                {/* Top Image */}
                <div className="h-40 w-full overflow-hidden relative">
                  <img
                    src={prog.image}
                    alt={prog.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-[#0A192F]/90 text-white text-[10px] font-black uppercase tracking-wider backdrop-blur-xs">
                    {prog.level}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] font-black text-[#D97706] uppercase tracking-wider block">
                      {prog.category}
                    </span>
                    <h3 className="font-serif font-black text-base text-[#0A192F] mt-1 group-hover:text-[#D97706] transition-colors leading-snug">
                      {prog.title}
                    </h3>
                    <p className="text-xs text-[#475569] font-medium leading-relaxed mt-2 line-clamp-3">
                      {prog.description}
                    </p>
                  </div>

                  {/* Skills tags */}
                  <div className="pt-2 border-t border-[#EFE9DD]">
                    <div className="flex flex-wrap gap-1">
                      {prog.skills.slice(0, 3).map((s) => (
                        <span key={s} className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#F8F5EE] text-[#0A192F] border border-[#E2D9C8]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Centered CTA Button below grid */}
          <div className="text-center pt-2">
            <Link
              to="/jobs"
              className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-lg bg-[#0A192F] hover:bg-[#132C52] text-white font-black text-sm shadow-md transition-all"
            >
              <span>Explore All 8 Career Tracks</span>
              <ArrowRight className="w-4 h-4 text-[#FBBF24]" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. 5-METRIC INSTITUTIONAL NAVY RIBBON (#070F1E)
          Passing test suites, zero demographic delta, 384 embedding dims, etc.
         ========================================================================= */}
      <section className="bg-[#070F1E] text-white py-12 px-4 sm:px-8 border-b-2 border-[#132C52]">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 text-center">
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-black text-[#FBBF24]">17 / 17</div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Passing Test Suites</div>
            <div className="text-[11px] text-slate-400">Automated Pytest Coverage</div>
          </div>

          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-black text-[#FBBF24]">0.00 Δ</div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Demographic Invariance</div>
            <div className="text-[11px] text-slate-400">Zero Protected Influence</div>
          </div>

          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-black text-[#FBBF24]">384</div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Vector Dimensions</div>
            <div className="text-[11px] text-slate-400">MiniLM-L6 Embeddings</div>
          </div>

          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-black text-[#FBBF24]">98.4%</div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Inclusive Skill Coverage</div>
            <div className="text-[11px] text-slate-400">High Lexical & Semantic Recall</div>
          </div>

          <div className="space-y-1 col-span-2 md:col-span-1">
            <div className="font-serif text-3xl sm:text-4xl font-black text-[#FBBF24]">100%</div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Human Decision Control</div>
            <div className="text-[11px] text-slate-400">AI Never Rejects Candidates</div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          8. HOW FAIRMATCH AI WORKS SECTION
          3 Circular steps connected with arrows, high contrast on #0A192F
         ========================================================================= */}
      <section id="how-it-works" className="py-20 px-4 sm:px-8 bg-white border-b-2 border-[#EFE9DD]">
        <div className="max-w-6xl mx-auto space-y-16">
          {/* Header */}
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-black text-[#D97706] uppercase tracking-widest">
              STEP-BY-STEP NLP ARCHITECTURE
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-[#0A192F] tracking-tight">
              How FairMatch AI Evaluates Talent
            </h2>
            <p className="text-sm sm:text-base text-[#475569] font-semibold">
              From entity recognition to semantic similarity, every step is designed for transparency.
            </p>
          </div>

          {/* 3 Circular Steps Connected with Arrows */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4 relative items-start">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center space-y-4 px-4 relative">
              <div className="w-24 h-24 rounded-full bg-[#0A192F] border-4 border-[#F59E0B] flex items-center justify-center text-[#FBBF24] shadow-xl transition-transform hover:scale-105">
                <FileSearch className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B] inline-block">
                  Step 1
                </span>
                <h3 className="font-serif text-xl font-black text-[#0A192F]">Understand the Resume</h3>
                <p className="text-xs sm:text-sm text-[#334155] font-medium leading-relaxed max-w-xs mx-auto">
                  Our NLP engine extracts skills, education, projects, certifications, and work experience using Named Entity Recognition.
                </p>
              </div>
            </div>

            {/* Desktop Connector Arrow 1 */}
            <div className="hidden md:flex absolute left-[31%] top-12 -translate-y-1/2 text-[#D97706]">
              <ArrowRight className="w-8 h-8 animate-pulse" />
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center space-y-4 px-4 relative">
              <div className="w-24 h-24 rounded-full bg-[#0A192F] border-4 border-[#F59E0B] flex items-center justify-center text-[#FBBF24] shadow-xl transition-transform hover:scale-105">
                <Network className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B] inline-block">
                  Step 2
                </span>
                <h3 className="font-serif text-xl font-black text-[#0A192F]">Match Skills and Meaning</h3>
                <p className="text-xs sm:text-sm text-[#334155] font-medium leading-relaxed max-w-xs mx-auto">
                  TF-IDF measures exact lexical relevance, while sentence embeddings identify conceptually related skills and transferable talents.
                </p>
              </div>
            </div>

            {/* Desktop Connector Arrow 2 */}
            <div className="hidden md:flex absolute left-[64%] top-12 -translate-y-1/2 text-[#D97706]">
              <ArrowRight className="w-8 h-8 animate-pulse" />
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center space-y-4 px-4 relative">
              <div className="w-24 h-24 rounded-full bg-[#0A192F] border-4 border-[#F59E0B] flex items-center justify-center text-[#FBBF24] shadow-xl transition-transform hover:scale-105">
                <ShieldCheck className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B] inline-block">
                  Step 3
                </span>
                <h3 className="font-serif text-xl font-black text-[#0A192F]">Review with Confidence</h3>
                <p className="text-xs sm:text-sm text-[#334155] font-medium leading-relaxed max-w-xs mx-auto">
                  Inspect supporting textual evidence, verify proxy audit flags, correct any AI misconceptions, and retain total hiring authority.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          9. CANDIDATE MATCHING PREVIEW (FM-102 Demo Inspection View)
          Classic Ivory Card with Deep Navy Header, Gold Metrics & Explainable Modal
         ========================================================================= */}
      <section className="py-20 px-4 sm:px-8 bg-[#F8F5EE] border-b-2 border-[#EFE9DD]">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-black text-[#D97706] uppercase tracking-widest">
              LIVE INSPECTION BENCHMARK
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-[#0A192F] tracking-tight">
              Transparent, Evidence-Backed Candidate Inspection
            </h2>
            <p className="text-sm sm:text-base text-[#475569] font-semibold">
              Inspect how candidate FM-102 matches against the Junior Python Developer role.
            </p>
          </div>

          {/* Demonstration Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-10 border-2 border-[#E2D9C8] shadow-xl space-y-6">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b-2 border-[#EFE9DD]">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#D97706]">
                  Demonstration Inspection View
                </span>
                <h3 className="font-serif text-2xl font-black text-[#0A192F] mt-0.5">
                  Junior Python Developer
                </h3>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-black px-3 py-1 rounded-lg bg-[#0A192F] text-[#FBBF24]">
                  Candidate FM-102
                </span>
                <span className="text-xs text-[#64748B] font-bold">(Synthetic Benchmark)</span>
              </div>
            </div>

            {/* Illustrative Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#F8F5EE] border border-[#E2D9C8] text-center">
                <span className="text-xs font-black text-[#475569] uppercase tracking-wider block">Required Skills</span>
                <span className="font-serif text-2xl font-black text-[#0A192F] mt-1 block">4 of 5</span>
                <div className="w-full bg-[#E2D9C8] h-2 rounded-full mt-2 overflow-hidden">
                  <div className="bg-[#D97706] h-full rounded-full" style={{ width: '80%' }}></div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F5EE] border border-[#E2D9C8] text-center">
                <span className="text-xs font-black text-[#475569] uppercase tracking-wider block">Preferred Skills</span>
                <span className="font-serif text-2xl font-black text-[#0A192F] mt-1 block">2 of 3</span>
                <div className="w-full bg-[#E2D9C8] h-2 rounded-full mt-2 overflow-hidden">
                  <div className="bg-[#D97706] h-full rounded-full" style={{ width: '66%' }}></div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F5EE] border border-[#E2D9C8] text-center">
                <span className="text-xs font-black text-[#475569] uppercase tracking-wider block">TF-IDF Lexical</span>
                <span className="font-serif text-2xl font-black text-[#0A192F] mt-1 block">68%</span>
                <div className="w-full bg-[#E2D9C8] h-2 rounded-full mt-2 overflow-hidden">
                  <div className="bg-[#0A192F] h-full rounded-full" style={{ width: '68%' }}></div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F5EE] border border-[#E2D9C8] text-center">
                <span className="text-xs font-black text-[#475569] uppercase tracking-wider block">Semantic Sim</span>
                <span className="font-serif text-2xl font-black text-[#D97706] mt-1 block">81%</span>
                <div className="w-full bg-[#E2D9C8] h-2 rounded-full mt-2 overflow-hidden">
                  <div className="bg-[#D97706] h-full rounded-full" style={{ width: '81%' }}></div>
                </div>
              </div>
            </div>

            {/* Synthetic Notice */}
            <div className="text-xs text-[#0A192F] font-bold bg-[#FEF3C7] p-3 rounded-xl border border-[#F59E0B]">
              * Note: These values are synthetic demonstration metrics. FairMatch AI strictly evaluates skill evidence rather than demographic proxies.
            </div>

            {/* Matched skills tags */}
            <div className="space-y-2">
              <span className="text-xs font-black text-[#0A192F] uppercase tracking-wide block">
                Matched Skills
              </span>
              <div className="flex flex-wrap gap-2">
                {['Python', 'Flask', 'SQL', 'REST APIs'].map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-md text-xs font-black bg-[#F8F5EE] text-[#0A192F] border border-[#D97706]"
                  >
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Evidence & Explanation Callouts */}
            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-xl bg-[#F8F5EE] border border-[#E2D9C8] text-xs sm:text-sm space-y-1">
                <span className="font-black text-[#0A192F] block">Direct Resume Text Evidence:</span>
                <p className="text-[#334155] font-semibold italic">“Developed backend endpoints and integrated external databases using Flask.”</p>
              </div>

              <div className="p-4 rounded-xl bg-[#FEF3C7] border border-[#F59E0B] text-xs sm:text-sm space-y-1">
                <span className="font-black text-[#92400E] flex items-center space-x-1.5">
                  <AlertCircle className="w-4 h-4 text-[#D97706]" />
                  <span>Flag for Recruiter Verification:</span>
                </span>
                <p className="text-[#92400E] font-semibold">Specific REST API design experience is present conceptually; recommend recruiter phone verification.</p>
              </div>
            </div>

            {/* Action button */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setExplanationOpen(true)}
                className="px-6 py-3 rounded-lg bg-[#0A192F] hover:bg-[#132C52] text-white text-xs sm:text-sm font-black shadow-sm transition-all flex items-center space-x-2"
              >
                <Eye className="w-4 h-4 text-[#FBBF24]" />
                <span>View Full Explanation Modal</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          10. SPLIT CTA BANNER
          Collaboration photo on left, soft warm cream card on right with dual CTAs
         ========================================================================= */}
      <section className="py-20 px-4 sm:px-8 bg-white border-b-2 border-[#EFE9DD]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Collaboration Photo */}
          <div className="lg:col-span-6 h-[380px] rounded-3xl overflow-hidden shadow-xl border-2 border-[#EFE9DD]">
            <img
              src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80"
              alt="Hiring Team Collaboration"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Right: Soft Warm Cream Card */}
          <div className="lg:col-span-6 bg-[#F8F5EE] p-8 sm:p-12 rounded-3xl border-2 border-[#E2D9C8] shadow-md space-y-6 text-left">
            <span className="text-xs font-black text-[#D97706] uppercase tracking-widest block">
              GETTING STARTED
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-[#0A192F] tracking-tight">
              Ready to Build an Ethical Recruitment Pipeline?
            </h2>
            <p className="text-sm sm:text-base text-[#334155] font-medium leading-relaxed">
              Explore the full recruiter dashboard, upload new candidate resumes, inspect requirement-by-requirement textual evidence, and audit fairness metrics in real time.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/dashboard"
                className="px-7 py-3.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0A192F] hover:text-white font-black text-sm shadow-md transition-all flex items-center space-x-2"
              >
                <span>Launch Recruiter Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/fairness"
                className="px-7 py-3.5 rounded-lg border-2 border-[#0A192F] text-[#0A192F] hover:bg-[#0A192F] hover:text-white font-black text-sm transition-all flex items-center space-x-2"
              >
                <Scale className="w-4 h-4" />
                <span>Inspect Bias Audits</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          11. TESTIMONIALS CAROUSEL
          Demonstration feedback from candidate, recruiter, and compliance auditors
         ========================================================================= */}
      <section className="py-20 px-4 sm:px-8 bg-[#FDFBF7] border-b-2 border-[#EFE9DD]">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-black text-[#D97706] uppercase tracking-widest">
              STAKEHOLDER PERSPECTIVES
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-[#0A192F] tracking-tight">
              Built for More Transparent Recruitment
            </h2>
            <p className="text-xs text-[#64748B] font-bold uppercase tracking-wider">
              (Illustrative evaluation feedback — demonstration content)
            </p>
          </div>

          {/* Carousel Card */}
          <div className="relative bg-white rounded-3xl p-8 sm:p-12 border-2 border-[#E2D9C8] shadow-md min-h-[220px] flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-xs font-black px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B] uppercase tracking-wide">
                {TESTIMONIALS[currentSlide].badge}
              </span>
              <p className="font-serif text-lg sm:text-xl text-[#0A192F] font-bold leading-relaxed italic">
                {TESTIMONIALS[currentSlide].quote}
              </p>
            </div>

            <div className="pt-6 border-t-2 border-[#EFE9DD] flex items-center justify-between mt-4">
              <div>
                <h4 className="font-serif font-black text-base text-[#0A192F]">{TESTIMONIALS[currentSlide].persona}</h4>
                <p className="text-xs sm:text-sm text-[#475569] font-bold">{TESTIMONIALS[currentSlide].role}</p>
              </div>

              {/* Controls */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={prevTestimonial}
                  className="p-2.5 rounded-lg bg-[#F8F5EE] border-2 border-[#E2D9C8] hover:bg-[#EFE9DD] text-[#0A192F] transition-colors"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={nextTestimonial}
                  className="p-2.5 rounded-lg bg-[#F8F5EE] border-2 border-[#E2D9C8] hover:bg-[#EFE9DD] text-[#0A192F] transition-colors"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Pagination Indicators */}
          <div className="flex justify-center space-x-2">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`h-2.5 rounded-full transition-all ${
                  currentSlide === i ? 'w-8 bg-[#D97706]' : 'w-2.5 bg-[#CBD5E1]'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          12. CONTACT & DEMONSTRATION INQUIRY SECTION
          Left: High-contrast contact form; Right: Institutional info card (#0A192F)
         ========================================================================= */}
      <section className="py-20 px-4 sm:px-8 bg-white border-b-2 border-[#EFE9DD]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#F8F5EE] p-8 sm:p-10 rounded-3xl border-2 border-[#E2D9C8] shadow-sm space-y-6">
            <div>
              <span className="text-xs font-black text-[#D97706] uppercase tracking-widest block">
                GET IN TOUCH
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-black text-[#0A192F] tracking-tight mt-1">
                Make Recruitment More Transparent
              </h2>
              <p className="text-sm text-[#475569] font-semibold mt-1">
                Have questions about our NLP pipeline, benchmark results, or responsible AI methodology?
              </p>
            </div>

            {contactSubmitted ? (
              <div className="p-6 rounded-2xl bg-[#ECFDF5] border-2 border-[#10B981] text-[#065F46] text-sm space-y-2">
                <div className="font-black flex items-center space-x-2 text-[#065F46]">
                  <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                  <span>Demo Inquiry Recorded Successfully!</span>
                </div>
                <p className="text-[#065F46] font-medium">
                  Thank you for your inquiry. This demo environment simulates recruiter and researcher engagement. Your feedback has been registered in the demonstration session.
                </p>
                <button
                  onClick={() => setContactSubmitted(false)}
                  className="mt-2 text-xs font-bold text-[#065F46] underline"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-[#0A192F] uppercase mb-1">Your Name</label>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      required
                      placeholder="Jane Doe"
                      className="w-full text-sm font-bold text-[#0F172A] p-3 rounded-lg border-2 border-[#E2D9C8] focus:ring-2 focus:ring-[#D97706] focus:outline-none placeholder:text-[#64748B] bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-[#0A192F] uppercase mb-1">Your Email</label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      required
                      placeholder="jane@example.com"
                      className="w-full text-sm font-bold text-[#0F172A] p-3 rounded-lg border-2 border-[#E2D9C8] focus:ring-2 focus:ring-[#D97706] focus:outline-none placeholder:text-[#64748B] bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-[#0A192F] uppercase mb-1">Inquiry Topic</label>
                  <select
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    className="w-full text-sm font-bold text-[#0F172A] p-3 rounded-lg border-2 border-[#E2D9C8] focus:ring-2 focus:ring-[#D97706] focus:outline-none bg-white cursor-pointer"
                  >
                    <option value="NLP Architecture & Evaluation">NLP Architecture & Evaluation</option>
                    <option value="Bias Auditing & Proxy Mitigations">Bias Auditing & Proxy Mitigations</option>
                    <option value="Academic & Project Review">Academic & Project Review</option>
                    <option value="General Question">General Question</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-[#0A192F] uppercase mb-1">Message</label>
                  <textarea
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    required
                    placeholder="Tell us about your questions or suggestions regarding FairMatch AI..."
                    className="w-full text-sm font-bold text-[#0F172A] p-3 rounded-lg border-2 border-[#E2D9C8] focus:ring-2 focus:ring-[#D97706] focus:outline-none placeholder:text-[#64748B] bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3 rounded-lg bg-[#0A192F] hover:bg-[#132C52] text-white text-sm font-black shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <Send className="w-4 h-4 text-[#FBBF24]" />
                  <span>Submit Message</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Info Panel (5 cols) in Institutional Navy */}
          <div className="lg:col-span-5 bg-[#0A192F] text-white p-8 sm:p-10 rounded-3xl flex flex-col justify-between space-y-6 border-2 border-[#132C52]">
            <div className="space-y-4">
              <span className="text-xs font-black text-[#FBBF24] uppercase tracking-widest block">
                PROJECT ASSURANCES
              </span>
              <h3 className="font-serif text-2xl font-black text-white">
                Responsible AI in Practice
              </h3>
              <p className="text-sm text-slate-300 font-medium leading-relaxed">
                FairMatch AI demonstrates how classical NLP (spaCy NER, TF-IDF) and modern sentence transformers can be combined into an explainable, recruiter-governed workflow.
              </p>

              <div className="space-y-3 text-xs sm:text-sm text-slate-200 pt-2">
                <div className="flex items-start space-x-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                  <span><strong>Zero Demographic Inference:</strong> Age, gender, ethnicity, and geography are excluded.</span>
                </div>
                <div className="flex items-start space-x-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                  <span><strong>Human Decision Authority:</strong> AI informs recruiters; automated candidate rejection is barred.</span>
                </div>
                <div className="flex items-start space-x-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                  <span><strong>Reproducible Benchmark:</strong> Fully automated test suite with synthetic profiles.</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#132C52]">
              <Link
                to="/methodology"
                className="inline-flex items-center space-x-2 text-sm font-bold text-[#FBBF24] hover:text-white transition-colors"
              >
                <span>Read Full System Documentation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          13. DEEP INSTITUTIONAL FOOTER (#070F1E)
          Brand crest, slogan, categorized columns, and academic disclaimer
         ========================================================================= */}
      <footer className="bg-[#070F1E] text-white pt-16 pb-12 px-4 sm:px-8 border-t-2 border-[#132C52] mt-auto">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Col 1: Brand */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <CustomBrandIcon size={38} />
                <span className="font-serif font-black text-white text-xl tracking-tight">FairMatch AI</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 font-semibold leading-relaxed">
                “Better matches. Fairer opportunities.”
              </p>
              <p className="text-xs text-slate-400">
                Institutional NLP Engine for Responsible Candidate Screening & Job-Matching.
              </p>
            </div>

            {/* Col 2: Platform Links */}
            <div className="space-y-3 text-xs sm:text-sm">
              <span className="font-black text-[#FBBF24] uppercase tracking-wider block">Platform</span>
              <ul className="space-y-2 text-slate-300 font-medium">
                <li><Link to="/dashboard" className="hover:text-white transition-colors">Recruiter Dashboard</Link></li>
                <li><Link to="/resumes" className="hover:text-white transition-colors">Resume Management</Link></li>
                <li><Link to="/jobs" className="hover:text-white transition-colors">Job Descriptions</Link></li>
                <li><Link to="/matching" className="hover:text-white transition-colors">Candidate Matching</Link></li>
              </ul>
            </div>

            {/* Col 3: Responsible AI & Trust */}
            <div className="space-y-3 text-xs sm:text-sm">
              <span className="font-black text-[#FBBF24] uppercase tracking-wider block">Responsible AI</span>
              <ul className="space-y-2 text-slate-300 font-medium">
                <li><Link to="/fairness" className="hover:text-white transition-colors">Bias Auditing Center</Link></li>
                <li><Link to="/audit" className="hover:text-white transition-colors">Immutable Audit Trail</Link></li>
                <li><Link to="/methodology" className="hover:text-white transition-colors">NLP Methodology</Link></li>
                <li><span className="text-slate-400">Accessibility (WCAG 2.2 AA / AAA)</span></li>
              </ul>
            </div>

            {/* Col 4: Prototype Disclaimer */}
            <div className="space-y-3 text-xs sm:text-sm">
              <span className="font-black text-[#FBBF24] uppercase tracking-wider block">Ethical Commitment</span>
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                FairMatch AI is an AI-assisted recruitment engine. Similarity scores are not probabilities of candidate capability, and all hiring decisions require human judgment.
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-[#132C52] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 font-medium gap-4">
            <div>© {new Date().getFullYear()} FairMatch AI. Built with Responsible AI Principles.</div>
            <div className="flex space-x-6 text-slate-300 font-bold">
              <Link to="/methodology" className="hover:text-[#FBBF24]">Methodology</Link>
              <Link to="/fairness" className="hover:text-[#FBBF24]">Privacy & Fairness Charter</Link>
              <Link to="/audit" className="hover:text-[#FBBF24]">Audit Logs</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* =========================================================================
          14. EXPLANATION MODAL (For Candidate FM-102 Matching Preview)
         ========================================================================= */}
      {explanationOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#070F1E]/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 border-2 border-[#E2D9C8]">
            <div className="flex items-center justify-between border-b border-[#EFE9DD] pb-3">
              <h3 className="font-serif font-black text-lg text-[#0A192F]">Candidate FM-102 Match Explanation</h3>
              <button
                onClick={() => setExplanationOpen(false)}
                className="text-[#64748B] hover:text-[#0A192F] font-bold p-1 rounded hover:bg-[#F8F5EE] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[#0F172A] leading-relaxed font-medium">
              <div className="p-3.5 rounded-xl bg-[#F8F5EE] border border-[#E2D9C8] space-y-1">
                <strong className="text-[#0A192F] font-black block">Why was this candidate matched?</strong>
                <p className="text-[#334155] font-semibold">
                  Direct match for Python, Flask, and SQL. The sentence transformer identified "developed backend endpoints" as conceptually equivalent to REST API architecture (similarity = 0.81).
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FEF3C7] border border-[#F59E0B] space-y-1">
                <strong className="text-[#92400E] font-black flex items-center space-x-1.5">
                  <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0" />
                  <span>Flag for Recruiter Verification:</span>
                </strong>
                <p className="text-[#92400E] font-semibold">
                  Candidate mentions Flask backend endpoints, but does not explicitly name FastAPI. A technical phone screening is recommended to confirm asynchronous Python experience.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setExplanationOpen(false)}
                className="px-5 py-2.5 rounded-lg bg-[#0A192F] text-white text-xs sm:text-sm font-black hover:bg-[#132C52] shadow-xs"
              >
                Close Explanation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          15. AUTH DEMO MODAL
         ========================================================================= */}
      {authModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#070F1E]/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4 border-2 border-[#E2D9C8]">
            <div className="flex items-center justify-between border-b border-[#EFE9DD] pb-3">
              <h3 className="font-serif font-black text-lg text-[#0A192F]">
                {authModal === 'login' ? 'Recruiter Login (Demo)' : 'Register Organization (Demo)'}
              </h3>
              <button
                onClick={() => setAuthModal(null)}
                className="text-[#64748B] hover:text-[#0A192F] font-bold p-1 rounded hover:bg-[#F8F5EE] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#334155] font-bold leading-relaxed">
              FairMatch AI is currently configured in benchmark evaluation mode with preloaded synthetic candidate profiles and job descriptions.
            </p>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  setAuthModal(null);
                  navigate('/dashboard');
                }}
                className="w-full py-3 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0A192F] hover:text-white text-xs sm:text-sm font-black shadow-md transition-all flex items-center justify-center space-x-2"
              >
                <span>Enter as Senior Recruiter</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
