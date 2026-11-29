import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Stethoscope,
  Calendar,
  Clock,
  Award,
  CheckCircle2,
  X,
} from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SPECIALISTS_15 } from '../data/specialistsData';

const SPECIALTIES = [
  'All',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'General Medicine',
];

const DEFAULT_SLOTS = ['10:00 AM', '11:30 AM', '04:00 PM', '06:00 PM'];

const formatDoctorName = (name = '') => {
  const cleanName = String(name).trim();
  if (!cleanName) return 'Doctor';
  return /^dr\.?\s+/i.test(cleanName) ? cleanName : `Dr. ${cleanName}`;
};

const getInitials = (name = '') => {
  const parts = String(name)
    .replace(/^dr\.?\s*/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'DR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
};

const normalizeApiDoctor = (doc, index) => {
  const fallback = SPECIALISTS_15[index % SPECIALISTS_15.length];
  return {
    _id: doc._id || fallback._id,
    name: doc.userId?.name || doc.name || fallback.name,
    specialty: doc.specialty || fallback.specialty,
    qualification: doc.qualification || fallback.qualification,
    bio: doc.bio || fallback.bio,
    experienceYears: doc.experienceYears || fallback.experienceYears,
    consultationFee: doc.consultationFee ?? doc.fee ?? fallback.fee,
    timeSlots:
      Array.isArray(doc.timeSlots) && doc.timeSlots.length > 0
        ? doc.timeSlots
        : fallback.slots,
  };
};

const buildFifteenDoctors = (apiDoctors = []) => {
  const normalized = apiDoctors.map((doc, idx) => normalizeApiDoctor(doc, idx));
  if (normalized.length >= 15) return normalized.slice(0, 15);

  const existingIds = new Set(normalized.map((d) => String(d._id)));
  const extras = SPECIALISTS_15.filter((d) => !existingIds.has(String(d._id))).map(
    (d) => ({
      _id: d._id,
      name: d.name,
      specialty: d.specialty,
      qualification: d.qualification,
      bio: d.bio,
      experienceYears: d.experienceYears,
      consultationFee: d.fee,
      timeSlots: d.slots,
    })
  );

  return [...normalized, ...extras].slice(0, 15);
};

export default function DoctorsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState(() => buildFifteenDoctors([]));
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('All');

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    appointmentDate: new Date().toISOString().split('T')[0],
    timeSlot: '',
    symptoms: '',
  });
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingStatus, setBookingStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchDoctors = useCallback(
    async (targetSpecialty = specialty, targetSearch = search) => {
      setLoading(true);
      try {
        const params = { limit: 20 };
        if (targetSpecialty && targetSpecialty !== 'All') {
          params.specialty = targetSpecialty;
        }
        if (targetSearch.trim()) {
          params.search = targetSearch.trim();
        }

        const { data } = await API.get('/doctors', { params });
        const apiList = Array.isArray(data?.doctors) ? data.doctors : [];
        let list = buildFifteenDoctors(apiList);

        if (targetSpecialty && targetSpecialty !== 'All') {
          list = list.filter(
            (d) => d.specialty?.toLowerCase() === targetSpecialty.toLowerCase()
          );
        }
        if (targetSearch.trim()) {
          const q = targetSearch.trim().toLowerCase();
          list = list.filter(
            (d) =>
              d.name?.toLowerCase().includes(q) ||
              d.specialty?.toLowerCase().includes(q) ||
              d.qualification?.toLowerCase().includes(q)
          );
        }

        setDoctors(list);
      } catch (err) {
        console.error('Failed to load doctors:', err);
        let fallbackList = buildFifteenDoctors([]);
        if (targetSpecialty && targetSpecialty !== 'All') {
          fallbackList = fallbackList.filter(
            (d) => d.specialty?.toLowerCase() === targetSpecialty.toLowerCase()
          );
        }
        if (targetSearch.trim()) {
          const q = targetSearch.trim().toLowerCase();
          fallbackList = fallbackList.filter(
            (d) =>
              d.name?.toLowerCase().includes(q) ||
              d.specialty?.toLowerCase().includes(q) ||
              d.qualification?.toLowerCase().includes(q)
          );
        }
        setDoctors(fallbackList);
      } finally {
        setLoading(false);
      }
    },
    [specialty, search]
  );

  useEffect(() => {
    fetchDoctors(specialty, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specialty]);

  useEffect(() => {
    let isMounted = true;

    const fetchBookedSlots = async () => {
      if (!selectedDoctor || !bookingForm.appointmentDate) {
        if (isMounted) setBookedSlots([]);
        return;
      }

      if (isMounted) setLoadingSlots(true);
      try {
        const { data } = await API.get('/appointments/booked-slots', {
          params: {
            doctorId: selectedDoctor._id,
            date: bookingForm.appointmentDate,
          },
        });
        if (!isMounted) return;

        const taken = data.bookedSlots || [];
        setBookedSlots(taken);

        const slotList =
          selectedDoctor.timeSlots && selectedDoctor.timeSlots.length > 0
            ? selectedDoctor.timeSlots
            : DEFAULT_SLOTS;
        const availableSlots = slotList.filter((slot) => !taken.includes(slot));

        setBookingForm((prev) => ({
          ...prev,
          timeSlot:
            prev.timeSlot && !taken.includes(prev.timeSlot)
              ? prev.timeSlot
              : availableSlots[0] || '',
        }));
      } catch (err) {
        console.error('Failed to load booked slots:', err);
        if (isMounted) {
          showToast('Could not check booked slots for this date.', 'error');
        }
      } finally {
        if (isMounted) setLoadingSlots(false);
      }
    };

    fetchBookedSlots();
    return () => {
      isMounted = false;
    };
  }, [selectedDoctor, bookingForm.appointmentDate, showToast]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors(specialty, search);
  };

  const openBookingModal = (doc) => {
    if (!user) {
      showToast('Please sign in first to book an appointment.', 'info');
      navigate('/auth');
      return;
    }
    const slotList =
      doc.timeSlots && doc.timeSlots.length > 0 ? doc.timeSlots : DEFAULT_SLOTS;

    setSelectedDoctor(doc);
    setBookedSlots([]);
    setBookingForm({
      appointmentDate: new Date().toISOString().split('T')[0],
      timeSlot: slotList[0] || '',
      symptoms: '',
    });
    setBookingStatus({ type: '', message: '' });
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!selectedDoctor) return;

    if (!bookingForm.timeSlot) {
      const msg = 'No available time slots on this date. Please pick another date.';
      setBookingStatus({ type: 'error', message: msg });
      showToast(msg, 'error');
      return;
    }

    setSubmitting(true);
    setBookingStatus({ type: '', message: '' });
    try {
      await API.post('/appointments', {
        doctorId: selectedDoctor._id,
        appointmentDate: bookingForm.appointmentDate,
        timeSlot: bookingForm.timeSlot,
        symptoms: bookingForm.symptoms,
      });
      setBookedSlots((prev) =>
        prev.includes(bookingForm.timeSlot) ? prev : [...prev, bookingForm.timeSlot]
      );
      const successMsg = `Slot ${bookingForm.timeSlot} booked for ${bookingForm.appointmentDate}!`;
      setBookingStatus({
        type: 'success',
        message: 'Appointment booked successfully! Check your Appointments tab.',
      });
      showToast(successMsg, 'success');
      setTimeout(() => {
        setSelectedDoctor(null);
      }, 1400);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Could not book appointment.';
      setBookingStatus({ type: 'error', message: errMsg });
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const modalSlots =
    selectedDoctor?.timeSlots && selectedDoctor.timeSlots.length > 0
      ? selectedDoctor.timeSlots
      : DEFAULT_SLOTS;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <section id="specialists-section" className="scroll-mt-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#d4af37]">
              Meet Our Specialists
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#f5f5f0] mt-1">
              Available Doctors &amp; Slots
            </h1>
            <p className="text-xs text-[#9aa084] mt-1">
              Select a doctor to view real-time slot availability and book.
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto"
          >
            <div className="relative sm:w-72">
              <Search className="w-4 h-4 text-[#9aa084] absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search doctor or specialty..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#11150d] border border-[#28301b] text-xs sm:text-sm text-[#f5f5f0] placeholder:text-[#747a61] focus:outline-none focus:border-[#d4af37]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#d4af37] text-[#090b08] font-semibold text-xs sm:text-sm hover:bg-[#e4c052] transition cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>

        {/* Specialty Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-7">
          {SPECIALTIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSpecialty(item)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                specialty === item
                  ? 'bg-[#d4af37] text-[#090b08] font-semibold shadow-md shadow-[#d4af37]/15'
                  : 'bg-[#11150d] text-[#c8cbb9] border border-[#28301b] hover:border-[#d4af37]/50 hover:text-[#f5f5f0]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Doctors Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 rounded-2xl bg-[#11150d] border border-[#242a17] animate-pulse p-6"
              />
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="rounded-2xl bg-[#11150d] border border-[#262d19] p-12 text-center">
            <Stethoscope className="w-10 h-10 text-[#d4af37] mx-auto mb-3 opacity-85" />
            <h3 className="text-lg font-semibold text-[#f5f5f0]">No doctors found</h3>
            <p className="text-sm text-[#9aa084] mt-1">
              Try changing your specialty filter or search keyword.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doc) => {
              const docName = formatDoctorName(doc.name || 'Doctor');
              return (
                <div
                  key={doc._id}
                  className="group rounded-2xl bg-gradient-to-b from-[#14190f] to-[#0e120a] border border-[#28301b] hover:border-[#d4af37]/65 p-6 flex flex-col justify-between transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/50"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-[#232b16] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] font-bold text-sm shrink-0">
                          {getInitials(docName)}
                        </div>
                        <div>
                          <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#222916] text-[#d4af37] border border-[#d4af37]/25">
                            {doc.specialty}
                          </span>
                          <h2 className="text-lg font-bold text-[#f5f5f0] mt-1 group-hover:text-[#e8c658] transition">
                            {docName}
                          </h2>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[11px] uppercase tracking-wider text-[#8f957b] block">
                          Fee
                        </span>
                        <span className="text-lg font-bold text-[#d4af37]">
                          ${doc.consultationFee}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-[#adb298] mt-3">
                      {doc.qualification}
                    </p>

                    {doc.bio && (
                      <p className="text-xs text-[#959b80] mt-3 line-clamp-2 leading-relaxed">
                        {doc.bio}
                      </p>
                    )}

                    <div className="mt-4 pt-4 border-t border-[#1f2614] space-y-2 text-xs text-[#c7cab8]">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-[#d4af37] shrink-0" />
                        <span>{doc.experienceYears} Years Clinical Experience</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">
                          {(doc.timeSlots || []).join(' • ') || 'Flexible Slots'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openBookingModal(doc)}
                    className="mt-6 w-full py-2.5 px-4 rounded-xl bg-[#222916] hover:bg-[#d4af37] text-[#d4af37] hover:text-[#090b08] border border-[#d4af37]/45 font-semibold text-sm transition cursor-pointer"
                  >
                    Book Appointment
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Booking Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#12160e] border border-[#343e21] p-6 shadow-2xl">
            <div className="flex items-start justify-between pb-4 border-b border-[#232916]">
              <div>
                <span className="text-xs font-semibold text-[#d4af37] uppercase tracking-wider">
                  {selectedDoctor.specialty}
                </span>
                <h3 className="text-xl font-bold text-[#f5f5f0] mt-0.5">
                  {formatDoctorName(selectedDoctor.name || 'Doctor')}
                </h3>
                <p className="text-xs text-[#9aa084] mt-0.5">
                  Consultation Fee:{' '}
                  <span className="text-[#d4af37] font-semibold">
                    ${selectedDoctor.consultationFee}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoctor(null)}
                className="p-1.5 rounded-lg text-[#9aa084] hover:text-[#f5f5f0] hover:bg-[#1d2314] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingStatus.message && (
              <div
                className={`mt-4 px-4 py-3 rounded-xl text-sm flex items-center gap-2 ${
                  bookingStatus.type === 'success'
                    ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/60 border border-red-500/40 text-red-300'
                }`}
              >
                {bookingStatus.type === 'success' && (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{bookingStatus.message}</span>
              </div>
            )}

            <form onSubmit={handleBookAppointment} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#d4af37]" />
                    Appointment Date
                  </span>
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={bookingForm.appointmentDate}
                  onChange={(e) =>
                    setBookingForm((prev) => ({ ...prev, appointmentDate: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2b321c] text-sm text-[#f5f5f0] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-[#c5c7b7]">
                    Select Time Slot
                  </label>
                  {loadingSlots && (
                    <span className="text-[11px] text-[#d4af37]">Checking slots...</span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {modalSlots.map((slot) => {
                    const isBooked = bookedSlots.includes(slot);
                    const isSelected = bookingForm.timeSlot === slot && !isBooked;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked || loadingSlots}
                        onClick={() =>
                          setBookingForm((prev) => ({ ...prev, timeSlot: slot }))
                        }
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition ${
                          isBooked
                            ? 'bg-[#171913] text-[#6d735b] border-[#24291a] line-through cursor-not-allowed'
                            : isSelected
                            ? 'bg-[#d4af37] text-[#090b08] border-[#d4af37] cursor-pointer'
                            : 'bg-[#090b08] text-[#d6d6c8] border-[#28301b] hover:border-[#d4af37]/50 cursor-pointer'
                        }`}
                      >
                        {slot} {isBooked ? '(Booked)' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
                  Symptoms / Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={bookingForm.symptoms}
                  onChange={(e) =>
                    setBookingForm((prev) => ({ ...prev, symptoms: e.target.value }))
                  }
                  placeholder="Briefly describe your symptoms or reason for visit..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2b321c] text-sm text-[#f5f5f0] placeholder:text-[#747a61] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || loadingSlots || !bookingForm.timeSlot}
                className="w-full py-3 px-4 rounded-xl bg-[#d4af37] text-[#090b08] font-semibold text-sm hover:bg-[#e5c158] disabled:opacity-60 transition cursor-pointer"
              >
                {submitting ? 'Booking Slot...' : 'Confirm Appointment'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}