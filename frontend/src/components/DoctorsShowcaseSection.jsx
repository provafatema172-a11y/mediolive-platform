import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Clock, CalendarPlus, X, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SPECIALTIES_LIST, SPECIALISTS_15 } from '../data/specialistsData';

function getInitials(name = '') {
  return name
    .replace(/^Dr\.?\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function normalizeDoctor(doc, idx) {
  return {
    _id: doc._id || doc.id || `doc-${idx + 1}`,
    name: doc.name || `Dr. Specialist ${idx + 1}`,
    specialty: doc.specialty || 'General Medicine',
    qualification: doc.qualification || 'MBBS, FCPS',
    bio:
      doc.bio ||
      'Experienced clinical specialist offering personalized consultations and structured care.',
    experienceYears: doc.experienceYears || doc.experience || 8,
    fee: doc.fee ?? doc.consultationFee ?? 50,
    slots:
      Array.isArray(doc.slots) && doc.slots.length > 0
        ? doc.slots
        : ['10:00 AM', '11:30 AM', '04:00 PM', '06:00 PM'],
    featured: Boolean(doc.featured),
  };
}

export default function DoctorsShowcaseSection({
  title = 'Available Doctors & Slots',
  subtitle = 'Select a doctor to view real-time slot availability and book.',
  limit = null,
  onlyFeatured = false,
  ensureFifteen = false,
}) {
  const [doctors, setDoctors] = useState(SPECIALISTS_15);
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function loadDoctors() {
      try {
        const res = await api.get('/doctors');
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.doctors)
          ? res.data.doctors
          : [];

        if (!active) return;

        if (list.length > 0) {
          let formatted = list.map(normalizeDoctor);
          if (ensureFifteen && formatted.length < 15) {
            const needed = 15 - formatted.length;
            formatted = [...formatted, ...SPECIALISTS_15.slice(0, needed)];
          }
          setDoctors(formatted);
        } else {
          setDoctors(SPECIALISTS_15);
        }
      } catch {
        if (active) {
          setDoctors(SPECIALISTS_15);
        }
      }
    }

    loadDoctors();
    return () => {
      active = false;
    };
  }, [ensureFifteen]);

  const filteredDoctors = useMemo(() => {
    let list = doctors;

    if (onlyFeatured) {
      const featuredList = list.filter((d) => d.featured);
      list = featuredList.length > 0 ? featuredList : list;
    }

    if (selectedSpecialty !== 'All') {
      list = list.filter(
        (d) => d.specialty?.toLowerCase() === selectedSpecialty.toLowerCase()
      );
    }

    if (typeof limit === 'number') {
      list = list.slice(0, limit);
    }

    return list;
  }, [doctors, onlyFeatured, selectedSpecialty, limit]);

  const openBookingModal = (doctor) => {
    if (!user) {
      showToast('Please sign in first to book an appointment.', 'info');
      navigate('/auth');
      return;
    }
    setBookingDoctor(doctor);
    setSelectedSlot(doctor.slots?.[0] || '10:00 AM');
    setReason('');
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (!bookingDoctor || !selectedSlot) return;

    setSubmitting(true);
    try {
      await api.post('/appointments', {
        doctorId: bookingDoctor._id,
        date: selectedDate,
        timeSlot: selectedSlot,
        reason: reason.trim() || 'General clinical consultation',
      });
      showToast(
        `Appointment booked with ${bookingDoctor.name} (${selectedSlot})!`,
        'success'
      );
      setBookingDoctor(null);
      navigate('/appointments');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Could not book slot. Please try another time or check backend.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#f5f5f0] tracking-tight">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-[#9aa084]">{subtitle}</p>
      </div>

      {/* Specialty Filter Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        {SPECIALTIES_LIST.map((spec) => {
          const active = selectedSpecialty === spec;
          return (
            <button
              key={spec}
              type="button"
              onClick={() => setSelectedSpecialty(spec)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                active
                  ? 'bg-[#d4af37] text-[#090b08] border-[#d4af37] font-semibold shadow-sm'
                  : 'bg-[#12160c] text-[#c5c7b7] border-[#262e18] hover:border-[#d4af37]/50 hover:text-[#f5f5f0]'
              }`}
            >
              {spec}
            </button>
          );
        })}
      </div>

      {/* Doctors Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="rounded-3xl bg-[#11150b] border border-[#252d18] p-8 text-center text-sm text-[#9aa084]">
          No specialists found under <span className="text-[#d4af37]">{selectedSpecialty}</span>.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.map((doc) => (
            <div
              key={doc._id}
              className="rounded-3xl bg-gradient-to-b from-[#14190e] to-[#0d1008] border border-[#273018] p-6 flex flex-col justify-between hover:border-[#d4af37]/45 transition-all"
            >
              <div>
                {/* Top Row: Avatar + Specialty + Fee */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#1c2312] border border-[#303a1e] flex items-center justify-center text-sm font-bold text-[#d4af37] shrink-0">
                      {getInitials(doc.name)}
                    </div>
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#1b2212] text-[#a5ab90] border border-[#2b341b]">
                        {doc.specialty}
                      </span>
                      <h3 className="text-lg font-bold text-[#f5f5f0] mt-1 leading-snug">
                        {doc.name}
                      </h3>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[10px] uppercase tracking-wider text-[#8c9278]">
                      FEE
                    </div>
                    <div className="text-lg font-bold text-[#d4af37]">${doc.fee}</div>
                  </div>
                </div>

                {/* Qualification & Bio */}
                <p className="text-xs sm:text-sm font-medium text-[#b5baa0] mt-4">
                  {doc.qualification}
                </p>
                <p className="text-xs sm:text-sm text-[#8d9379] mt-2 leading-relaxed">
                  {doc.bio}
                </p>

                {/* Experience & Time Slots */}
                <div className="mt-5 pt-4 border-t border-[#1e2514] space-y-2.5 text-xs sm:text-sm text-[#c5c7b7]">
                  <div className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-[#d4af37] shrink-0" />
                    <span>{doc.experienceYears} Years Clinical Experience</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      {(doc.slots || []).join(' • ')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Book CTA Button */}
              <button
                type="button"
                onClick={() => openBookingModal(doc)}
                className="w-full mt-6 py-3 px-4 rounded-xl bg-[#d4af37] text-[#090b08] text-sm font-semibold hover:bg-[#e5c158] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4" />
                <span>Book Appointment</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {bookingDoctor && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#12160c] border border-[#2f381e] p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d4af37]">
                  {bookingDoctor.specialty} • Fee ${bookingDoctor.fee}
                </span>
                <h3 className="text-xl font-bold text-[#f5f5f0] mt-0.5">
                  Book with {bookingDoctor.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingDoctor(null)}
                className="p-1.5 rounded-xl border border-[#262e18] text-[#9aa084] hover:text-[#f5f5f0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
                  Appointment Date
                </label>
                <input
                  type="date"
                  required
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#29311b] text-sm text-[#f5f5f0] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
                  Available Time Slots
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(bookingDoctor.slots || []).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        selectedSlot === slot
                          ? 'bg-[#d4af37] text-[#090b08] border-[#d4af37]'
                          : 'bg-[#090b08] text-[#c5c7b7] border-[#262e18] hover:border-[#d4af37]/50'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
                  Symptoms / Reason (Optional)
                </label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Routine checkup, headache, follow-up"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#29311b] text-sm text-[#f5f5f0] placeholder:text-[#6e745c] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-[#d4af37] text-[#090b08] text-sm font-semibold hover:bg-[#e5c158] disabled:opacity-60 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Confirming...' : 'Confirm Appointment'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}