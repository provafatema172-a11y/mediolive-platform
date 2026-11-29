import { useEffect, useState, useCallback } from 'react';
import {
  Users,
  Stethoscope,
  CalendarCheck,
  DollarSign,
  PlusCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import API from '../api/axios';
import { useToast } from '../context/ToastContext';

const SPECIALTY_OPTIONS = [
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'General Medicine',
];

const SLOT_PRESETS = [
  {
    label: 'Morning Slots',
    value: '09:30 AM, 10:30 AM, 11:30 AM, 12:30 PM',
  },
  {
    label: 'Evening Slots',
    value: '04:00 PM, 05:30 PM, 07:00 PM, 08:30 PM',
  },
  {
    label: 'Full Day',
    value: '10:00 AM, 11:30 AM, 04:00 PM, 06:00 PM',
  },
];

export default function AdminDashboardPage() {
  const { showToast } = useToast();

  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    estimatedRevenue: 0,
  });
  const [loadingStats, setLoadingStats] = useState(false);

  const [form, setForm] = useState({
    userId: '',
    specialty: 'Cardiology',
    qualification: 'MBBS, FCPS',
    experienceYears: 5,
    consultationFee: 50,
    timeSlots: '10:00 AM, 11:30 AM, 04:00 PM, 06:00 PM',
    bio: '',
  });
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const { data } = await API.get('/appointments/stats');
      if (data.stats) setStats(data.stats);
    } catch (err) {
      console.error('Failed to load stats:', err);
      showToast('Failed to load platform analytics.', 'error');
    } finally {
      setLoadingStats(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreateDoctorProfile = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    setSubmitting(true);

    try {
      const payload = {
        userId: form.userId.trim(),
        specialty: form.specialty.trim(),
        qualification: form.qualification.trim(),
        experienceYears: Number(form.experienceYears),
        consultationFee: Number(form.consultationFee),
        timeSlots: form.timeSlots
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        bio: form.bio.trim(),
        isApproved: true,
      };

      await API.post('/doctors', payload);
      const msg = 'Doctor profile created/updated and approved for listing!';
      setFeedback({ type: 'success', message: msg });
      showToast(msg, 'success');
      setForm((prev) => ({ ...prev, userId: '', bio: '' }));
      fetchStats();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save doctor profile.';
      setFeedback({ type: 'error', message: msg });
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const statCards = [
    {
      label: 'Active Doctors',
      value: stats.totalDoctors,
      icon: Stethoscope,
      accent: true,
    },
    {
      label: 'Registered Patients',
      value: stats.totalPatients,
      icon: Users,
      accent: false,
    },
    {
      label: 'Total Appointments',
      value: stats.totalAppointments,
      icon: CalendarCheck,
      accent: false,
    },
    {
      label: 'Confirmed / Completed Fee',
      value: `$${stats.estimatedRevenue}`,
      icon: DollarSign,
      accent: true,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#d4af37]">
            Administration Panel
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#f5f5f0] mt-1 tracking-tight">
            Platform Analytics &{' '}
            <span className="text-[#d4af37]">Doctor Onboarding</span>
          </h1>
        </div>

        <button
          type="button"
          onClick={fetchStats}
          disabled={loadingStats}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-[#161c0e] hover:bg-[#222916] text-[#d4af37] border border-[#2f381e] text-xs font-semibold transition cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingStats ? 'animate-spin' : ''}`} />
          <span>{loadingStats ? 'Refreshing...' : 'Refresh Stats'}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-gradient-to-b from-[#151a10] to-[#0e120a] border border-[#28301b] p-5 flex items-center justify-between shadow-lg"
            >
              <div>
                <p className="text-xs text-[#9aa084]">{card.label}</p>
                <p
                  className={`text-2xl font-bold mt-1 ${
                    card.accent ? 'text-[#d4af37]' : 'text-[#f5f5f0]'
                  }`}
                >
                  {card.value}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[#222916] border border-[#d4af37]/35 flex items-center justify-center text-[#d4af37] shrink-0">
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Update Doctor Profile Form */}
      <div className="rounded-3xl bg-gradient-to-b from-[#14190f] to-[#0e120a] border border-[#28301b] p-6 sm:p-8 max-w-3xl shadow-2xl">
        <div className="flex items-center gap-2.5 mb-2">
          <PlusCircle className="w-5 h-5 text-[#d4af37]" />
          <h2 className="text-lg sm:text-xl font-bold text-[#f5f5f0]">
            Assign / Update Doctor Profile
          </h2>
        </div>

        <p className="text-xs text-[#9aa084] mb-6 leading-relaxed">
          Enter a registered user&apos;s MongoDB{' '}
          <code className="text-[#d4af37]">_id</code> (with role{' '}
          <code className="text-[#d4af37]">doctor</code>) to publish their specialist card and available slots.
        </p>

        {feedback.message && (
          <div
            className={`mb-5 px-4 py-3 rounded-xl text-sm flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                : 'bg-red-950/60 border border-red-500/40 text-red-300'
            }`}
          >
            {feedback.type === 'success' && (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <form
          onSubmit={handleCreateDoctorProfile}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
              Doctor User ID (MongoDB ObjectId)
            </label>
            <input
              type="text"
              name="userId"
              required
              value={form.userId}
              onChange={handleChange}
              placeholder="e.g. 67401a2b3c4d5e6f7a8b9c0d"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] placeholder:text-[#6e745c] focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
              Specialty
            </label>
            <input
              type="text"
              name="specialty"
              list="admin-specialty-list"
              required
              value={form.specialty}
              onChange={handleChange}
              placeholder="Cardiology"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] focus:outline-none focus:border-[#d4af37]"
            />
            <datalist id="admin-specialty-list">
              {SPECIALTY_OPTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
              Qualification
            </label>
            <input
              type="text"
              name="qualification"
              required
              value={form.qualification}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
              Experience (Years)
            </label>
            <input
              type="number"
              name="experienceYears"
              required
              min={0}
              value={form.experienceYears}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
              Consultation Fee ($)
            </label>
            <input
              type="number"
              name="consultationFee"
              required
              min={0}
              value={form.consultationFee}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-medium text-[#c5c7b7]">
                Time Slots (Comma separated)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SLOT_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, timeSlots: preset.value }))
                    }
                    className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-[#1d2413] hover:bg-[#2a331b] text-[#d4af37] border border-[#d4af37]/30 transition cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              name="timeSlots"
              value={form.timeSlots}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
              Short Bio
            </label>
            <textarea
              rows={2}
              name="bio"
              value={form.bio}
              onChange={handleChange}
              placeholder="Brief summary of clinical focus..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] placeholder:text-[#6e745c] focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <div className="sm:col-span-2 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-[#d4af37] text-[#090b08] font-semibold text-sm hover:bg-[#e5c158] disabled:opacity-60 transition cursor-pointer shadow-lg shadow-[#d4af37]/10"
            >
              {submitting ? 'Saving...' : 'Save Doctor Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}