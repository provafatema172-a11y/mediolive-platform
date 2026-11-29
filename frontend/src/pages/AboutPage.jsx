import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  CalendarCheck,
  ShieldCheck,
  Users,
  Stethoscope,
  Clock,
  CheckCircle2,
  Layers,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PILLARS = [
  {
    title: 'Conflict-Free Slot Protection',
    desc: 'Real-time availability validation checks already-booked slots for a selected date and doctor so two patients never collide on the same time window.',
    icon: CalendarCheck,
  },
  {
    title: 'Role-Based Access Control',
    desc: 'Dedicated workflows for Patients booking visits, Doctors managing schedules and clinical notes, and Admins overseeing specialist verification and operations.',
    icon: ShieldCheck,
  },
  {
    title: 'Transparent Specialist Directory',
    desc: 'Clear consultation fees, verified qualifications, clinical experience, and department filters across 15 specialist profiles for confident decision-making.',
    icon: Stethoscope,
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Filter & Select a Specialist',
    desc: 'Search by name, degree, or specialty department and compare chamber schedules and consultation fees upfront.',
  },
  {
    step: '02',
    title: 'Lock an Open Time Slot',
    desc: 'Pick your preferred date and time slot with instant conflict checks and clear symptom notes before confirming.',
  },
  {
    step: '03',
    title: 'Track Visits & Clinical Updates',
    desc: 'Monitor upcoming, completed, or cancelled appointments from one organized dashboard with zero guesswork.',
  },
];

const HIGHLIGHTS = [
  '15 Specialist Profiles Across Core Departments',
  'Real-Time Slot Availability & Double-Booking Guard',
  'JWT Authentication & Role-Protected Routes',
  'Responsive Olive & Gold Clinical Interface',
];

export default function AboutPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#161c10] via-[#10140b] to-[#090b08] border border-[#2f381e] p-7 sm:p-11 shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#222916] text-[#d4af37] border border-[#d4af37]/35">
              <Sparkles className="w-3.5 h-3.5" />
              About MediOlive Clinical Platform
            </span>

            <h1 className="text-3xl sm:text-5xl font-bold text-[#f5f5f0] tracking-tight leading-[1.15]">
              Modern Clinical Scheduling Built for{' '}
              <span className="text-[#d4af37]">Clarity &amp; Precision</span>
            </h1>

            <p className="text-sm sm:text-base text-[#a5ab90] leading-relaxed max-w-2xl">
              MediOlive bridges patients and verified specialists through a
              distraction-free, role-protected appointment platform. Designed with
              real-time slot protection and transparent scheduling workflows, it
              eliminates waiting-room uncertainty and booking overlaps.
            </p>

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

          {/* Right Highlights Checklist */}
          <div className="lg:col-span-4 rounded-2xl bg-[#0c0f08]/90 border border-[#283119] p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1f2614]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                Platform Standards
              </span>
              <Layers className="w-4 h-4 text-[#d4af37]" />
            </div>

            <ul className="space-y-3">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#d6d6c8]">
                  <CheckCircle2 className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="space-y-6">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#d4af37]">
            WHY MEDIOLIVE
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#f5f5f0] mt-1">
            Structured Around Reliability &amp; Care
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-3xl bg-gradient-to-b from-[#151a0e] to-[#0d1008] border border-[#283119] p-6 sm:p-7 space-y-4 hover:border-[#d4af37]/45 transition-colors"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#1d2413] border border-[#d4af37]/35 flex items-center justify-center text-[#d4af37]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#f5f5f0]">{pillar.title}</h3>
                <p className="text-xs sm:text-sm text-[#9aa084] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section className="rounded-3xl bg-[#11150d] border border-[#272e1a] p-7 sm:p-9 space-y-6">
        <div className="max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#d4af37]">
            HOW IT WORKS
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#f5f5f0] mt-1">
            From Specialist Selection to Confirmed Visit
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-[#0c0f09] border border-[#242c17] p-5 space-y-2.5"
            >
              <span className="text-xs font-bold tracking-widest text-[#d4af37]">
                STEP {item.step}
              </span>
              <h3 className="text-base font-bold text-[#f5f5f0]">{item.title}</h3>
              <p className="text-xs sm:text-sm text-[#9aa084] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture & Clinic Desk */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-gradient-to-b from-[#151a0e] to-[#0d1008] border border-[#283119] p-7 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#d4af37]">
              SYSTEM ARCHITECTURE
            </span>
            <h2 className="text-2xl font-bold text-[#f5f5f0]">
              Built with Full-Stack MERN Discipline
            </h2>
            <p className="text-xs sm:text-sm text-[#9aa084] leading-relaxed">
              Engineered using React, Vite, and Tailwind CSS on the frontend paired with
              Node.js, Express, and MongoDB on the backend—supporting JWT session
              protection, role-based views, and real-time slot conflict checks.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-2xl bg-[#0c0f08] border border-[#222916] p-3.5">
              <Users className="w-4 h-4 text-[#d4af37] mb-1.5" />
              <div className="text-xs font-bold text-[#f5f5f0]">3 Roles</div>
              <div className="text-[11px] text-[#8c9278]">Patient, Doctor, Admin</div>
            </div>
            <div className="rounded-2xl bg-[#0c0f08] border border-[#222916] p-3.5">
              <Stethoscope className="w-4 h-4 text-[#d4af37] mb-1.5" />
              <div className="text-xs font-bold text-[#f5f5f0]">15 Doctors</div>
              <div className="text-[11px] text-[#8c9278]">6 Core Specialties</div>
            </div>
            <div className="rounded-2xl bg-[#0c0f08] border border-[#222916] p-3.5">
              <Clock className="w-4 h-4 text-[#d4af37] mb-1.5" />
              <div className="text-xs font-bold text-[#f5f5f0]">Live Slots</div>
              <div className="text-[11px] text-[#8c9278]">Zero Double-Booking</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-b from-[#151a0e] to-[#0d1008] border border-[#283119] p-7 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#d4af37]">
              CLINIC DESK
            </span>
            <h2 className="text-2xl font-bold text-[#f5f5f0]">Visit MediOlive</h2>
            <div className="space-y-2.5 pt-1 text-xs sm:text-sm text-[#c5c7b7]">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#d4af37] shrink-0" />
                <span>CDA Avenue, G-Block, Chattogram, Bangladesh</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#d4af37] shrink-0" />
                <span>+880 1700-000000</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#d4af37] shrink-0" />
                <span>care@mediolive.clinic</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0c0f08] border border-[#242c17] p-4 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[#c5c7b7]">Sat – Thu</span>
              <span className="text-[#d4af37] font-semibold">09:00 AM – 09:00 PM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8c9278]">Friday</span>
              <span className="text-[#9aa084]">02:00 PM – 08:00 PM</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}