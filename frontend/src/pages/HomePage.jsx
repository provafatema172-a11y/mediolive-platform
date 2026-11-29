import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  CalendarCheck,
  Users,
  Stethoscope,
  Star,
  Award,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DoctorsShowcaseSection from '../components/DoctorsShowcaseSection';

const STATS = [
  {
    value: '5,000+',
    label: 'Consultations Managed',
    icon: Users,
  },
  {
    value: '50+',
    label: 'Expert Specialists',
    icon: Stethoscope,
  },
  {
    value: '98%',
    label: 'Patient Satisfaction',
    icon: Star,
  },
  {
    value: '15+',
    label: 'Years Clinical Standard',
    icon: Award,
  },
];

const TESTIMONIALS = [
  {
    quote:
      '"Booking a time slot was effortless and the doctor consultation felt genuinely unhurried. Getting the digital prescription right after the visit is super convenient."',
    name: 'Sohail Rahman',
    role: 'Patient',
    date: 'October 2026',
  },
  {
    quote:
      '"Clean dark interface, clear doctor fees and schedules, and zero confusion about appointment status. Everything worked smoothly from booking to print."',
    name: 'Ayesha Khan',
    role: 'Patient',
    date: 'November 2026',
  },
];

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      {/* Top Row: Hero Left + 4 Stats Cards Right */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#161c10] via-[#10140b] to-[#090b08] border border-[#2f381e] p-7 sm:p-10 shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#222916] text-[#d4af37] border border-[#d4af37]/35">
              <Sparkles className="w-3.5 h-3.5" />
              MediOlive Clinical Care
            </span>

            <h1 className="text-3xl sm:text-5xl font-bold text-[#f5f5f0] tracking-tight leading-[1.12]">
              Book Trusted Specialists with{' '}
              <span className="text-[#d4af37]">Conflict-Free Slots.</span>
            </h1>

            <p className="text-sm sm:text-base text-[#a5ab90] leading-relaxed max-w-2xl">
              Explore featured specialists below or open the full directory of 15 doctors
              and track your scheduled appointments anytime.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3.5">
            <Link
              to="/specialists"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#d4af37] text-[#090b08] text-xs sm:text-sm font-semibold hover:bg-[#e5c158] transition-colors shadow-md shadow-[#d4af37]/10"
            >
              <span>Explore Specialists</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to={user ? '/appointments' : '/auth'}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#2f381e] bg-[#14190e] text-xs sm:text-sm font-medium text-[#e4e7d7] hover:border-[#d4af37]/50 hover:text-[#d4af37] transition-colors"
            >
              <CalendarCheck className="w-4 h-4 text-[#d4af37]" />
              <span>View Appointments</span>
            </Link>
          </div>
        </div>

        {/* Right Side: 4 Stats Cards */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {STATS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-3xl bg-gradient-to-b from-[#151a0e] to-[#0d1008] border border-[#283119] p-6 flex flex-col justify-between space-y-5 hover:border-[#d4af37]/40 transition-colors"
              >
                <Icon className="w-5 h-5 text-[#d4af37]" />
                <div>
                  <div className="text-3xl font-bold text-[#f5f5f0] tracking-tight">
                    {item.value}
                  </div>
                  <div className="text-xs text-[#9aa084] mt-1">{item.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Special Doctors Section */}
      <DoctorsShowcaseSection
        title="Special Doctors & Slots"
        subtitle="Select a specialist to view slots and book an appointment."
        limit={6}
        onlyFeatured={true}
      />

      {/* About MediOlive Clinic + 4 Stats Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-3xl bg-gradient-to-b from-[#151a0e] to-[#0d1008] border border-[#283119] p-7 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#d4af37]">
              ABOUT MEDIOLIVE CLINIC
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#f5f5f0] tracking-tight leading-snug">
              Structured Care with Modern Precision
            </h2>
            <p className="text-sm text-[#9aa084] leading-relaxed">
              MediOlive brings together experienced specialists, transparent consultation
              schedules, and digital clinical summaries under one calm, organized platform
              so patients and doctors stay aligned at every step.
            </p>
          </div>

          <div className="pt-4 border-t border-[#222916] flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-[#9aa084]">
              Role-ready workflows for Patients, Doctors &amp; Admins
            </span>
            <Link
              to="/specialists"
              className="px-4 py-2.5 rounded-xl border border-[#2f381e] bg-[#14190e] text-xs font-semibold text-[#d4af37] hover:border-[#d4af37]/60 transition-colors"
            >
              Explore Specialists
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {STATS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-3xl bg-gradient-to-b from-[#151a0e] to-[#0d1008] border border-[#283119] p-6 flex flex-col justify-between space-y-5 hover:border-[#d4af37]/40 transition-colors"
              >
                <Icon className="w-5 h-5 text-[#d4af37]" />
                <div>
                  <div className="text-3xl font-bold text-[#f5f5f0] tracking-tight">
                    {item.value}
                  </div>
                  <div className="text-xs text-[#9aa084] mt-1">{item.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* What Our Patients Say + Visit MediOlive Desk & Hours */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#d4af37]">
              PATIENT STORIES
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#f5f5f0] mt-1">
              What Our Patients Say
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-3xl bg-gradient-to-b from-[#151a0e] to-[#0d1008] border border-[#283119] p-6 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center gap-1 text-[#d4af37]">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#d4af37] text-[#d4af37]" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-[#c5c7b7] leading-relaxed">
                    {t.quote}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#222916] flex items-end justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#f5f5f0]">{t.name}</div>
                    <div className="text-[11px] text-[#8c9278]">{t.role}</div>
                  </div>
                  <span className="text-[11px] text-[#8c9278]">{t.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-b from-[#151a0e] to-[#0d1008] border border-[#283119] p-7 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#d4af37]">
              CLINIC DESK &amp; HOURS
            </span>
            <div>
              <h2 className="text-2xl font-bold text-[#f5f5f0]">Visit MediOlive</h2>
              <p className="text-xs sm:text-sm text-[#9aa084] mt-1">
                Scheduled consultations and digital clinical record support.
              </p>
            </div>

            <div className="space-y-3 pt-1 text-xs sm:text-sm text-[#c5c7b7]">
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#d4af37] shrink-0" />
                <span>CDA Avenue, G-Block, Chattogram, Bangladesh</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#d4af37] shrink-0" />
                <span>+880 1700-000000</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#d4af37] shrink-0" />
                <span>care@mediolive.clinic</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0c0f08] border border-[#242c17] p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#c5c7b7] font-medium">Sat – Thu</span>
              <span className="text-[#d4af37] font-semibold">09:00 AM – 09:00 PM</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#8c9278]">Friday</span>
              <span className="text-[#9aa084]">Limited / Emergency Slots</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}