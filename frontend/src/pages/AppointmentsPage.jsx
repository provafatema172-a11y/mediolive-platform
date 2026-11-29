import { useEffect, useState, useCallback } from 'react';
import {
  Calendar,
  Clock,
  User,
  Stethoscope,
  Check,
  XCircle,
  FileText,
  Printer,
  X,
  ClipboardList,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STATUS_BADGE = {
  pending: 'bg-amber-950/70 text-amber-300 border-amber-500/30',
  confirmed: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/30',
  completed: 'bg-[#252d17] text-[#d4af37] border-[#d4af37]/35',
  cancelled: 'bg-red-950/70 text-red-300 border-red-500/30',
};

const FILTER_OPTIONS = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];

const formatDoctorName = (name = '') => {
  const cleanName = String(name).trim();
  if (!cleanName) return 'Doctor';
  return /^dr\.?\s+/i.test(cleanName) ? cleanName : `Dr. ${cleanName}`;
};

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export default function AppointmentsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // Prescription & Consultation Notes Modal state
  const [activeRxModal, setActiveRxModal] = useState(null);
  const [rxForm, setRxForm] = useState({
    doctorNotes: '',
    prescription: '',
    markCompleted: true,
  });
  const [savingRx, setSavingRx] = useState(false);

  // Custom Cancel Confirm Modal state
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/appointments', {
        params: statusFilter !== 'all' ? { status: statusFilter } : {},
      });
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error('Failed to load appointments:', err);
      showToast('Failed to load appointments', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleStatusUpdate = async (id, nextStatus) => {
    try {
      await API.patch(`/appointments/${id}`, { status: nextStatus });
      showToast(
        nextStatus === 'confirmed'
          ? 'Appointment confirmed!'
          : nextStatus === 'cancelled'
          ? 'Appointment cancelled.'
          : 'Appointment status updated!',
        nextStatus === 'cancelled' ? 'info' : 'success'
      );
      loadAppointments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to update status', 'error');
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await handleStatusUpdate(cancelTarget._id, 'cancelled');
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  const openPrescriptionModal = (item, markCompleted = true) => {
    setActiveRxModal(item);
    setRxForm({
      doctorNotes: item.doctorNotes || '',
      prescription: item.prescription || '',
      markCompleted,
    });
  };

  const handleSavePrescription = async (e) => {
    e.preventDefault();
    if (!activeRxModal) return;

    setSavingRx(true);
    try {
      const payload = {
        doctorNotes: rxForm.doctorNotes.trim(),
        prescription: rxForm.prescription.trim(),
      };
      if (rxForm.markCompleted) {
        payload.status = 'completed';
      }

      await API.patch(`/appointments/${activeRxModal._id}`, payload);
      showToast(
        rxForm.markCompleted
          ? 'Consultation completed & prescription issued!'
          : 'Prescription & notes updated!',
        'success'
      );
      setActiveRxModal(null);
      loadAppointments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save prescription', 'error');
    } finally {
      setSavingRx(false);
    }
  };

  const handlePrintPrescription = (item) => {
    const printWin = window.open('', '_blank', 'width=760,height=680');
    if (!printWin) {
      showToast('Please allow pop-ups to print prescription', 'info');
      return;
    }

    const docName = escapeHtml(
      formatDoctorName(item.doctorId?.userId?.name || 'Specialist')
    );
    const specialty = escapeHtml(item.doctorId?.specialty || 'General Medicine');
    const qualification = escapeHtml(item.doctorId?.qualification || '');
    const patientName = escapeHtml(item.patientId?.name || 'Patient');
    const apptDate = escapeHtml(item.appointmentDate || '');
    const timeSlot = escapeHtml(item.timeSlot || '');
    const symptoms = escapeHtml(item.symptoms || '');
    const doctorNotes = escapeHtml(
      item.doctorNotes || 'No clinical notes recorded.'
    );
    const prescription = escapeHtml(
      item.prescription || 'No medication prescribed.'
    );

    printWin.document.write(`
      <html>
        <head>
          <title>MediOlive Prescription - ${patientName}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 36px; color: #1a1d15; line-height: 1.6; }
            .header { border-bottom: 2px solid #556b2f; padding-bottom: 14px; margin-bottom: 22px; display: flex; justify-content: space-between; }
            .brand { font-size: 22px; font-weight: bold; color: #2f3b1c; }
            .brand span { color: #b68d1a; }
            .meta { background: #f7f8f4; border: 1px solid #dce0d2; padding: 14px; border-radius: 8px; margin-bottom: 20px; font-size: 13px; }
            .section { margin-bottom: 18px; }
            .label { font-size: 12px; font-weight: bold; text-transform: uppercase; color: #556b2f; margin-bottom: 6px; }
            .box { border: 1px solid #d4d8c8; border-radius: 8px; padding: 14px; white-space: pre-wrap; min-height: 60px; font-size: 14px; }
            .footer { margin-top: 40px; font-size: 11px; color: #666; border-top: 1px solid #e2e5da; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand">Medi<span>Olive</span> Clinical Summary</div>
              <div style="font-size:12px;color:#555;">Verified Digital Consultation Record</div>
            </div>
            <div style="text-align:right;font-size:13px;">
              <strong>${docName}</strong><br/>
              ${specialty} ${qualification ? `(${qualification})` : ''}
            </div>
          </div>
          <div class="meta">
            <strong>Patient:</strong> ${patientName} &nbsp;|&nbsp;
            <strong>Date:</strong> ${apptDate} &nbsp;|&nbsp;
            <strong>Slot:</strong> ${timeSlot}
          </div>
          ${
            symptoms
              ? `<div class="section"><div class="label">Reported Symptoms</div><div class="box">${symptoms}</div></div>`
              : ''
          }
          <div class="section">
            <div class="label">Clinical Diagnosis & Consultation Notes</div>
            <div class="box">${doctorNotes}</div>
          </div>
          <div class="section">
            <div class="label">Rx / Prescribed Medications & Advice</div>
            <div class="box">${prescription}</div>
          </div>
          <div class="footer">Generated via MediOlive Clinical Appointment Platform</div>
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    printWin.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header & Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#d4af37]">
            Consultation & Rx Records
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#f5f5f0] mt-1 tracking-tight">
            Appointments <span className="text-[#d4af37]">Hub</span>
          </h1>
          <p className="text-sm text-[#9aa084] mt-1">
            {user?.role === 'doctor'
              ? 'Manage incoming patient consultations, issue prescriptions, and update statuses.'
              : user?.role === 'admin'
              ? 'Monitor all platform appointments and clinical records.'
              : 'Track your booked doctor slots, consultation notes, and digital prescriptions.'}
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {FILTER_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize whitespace-nowrap transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#d4af37] text-[#090b08] shadow-sm'
                  : 'bg-[#11150d] text-[#c5c7b7] border border-[#28301b] hover:border-[#d4af37]/45 hover:text-[#f5f5f0]'
              }`}
            >
              {st}
            </button>
          ))}

          <button
            type="button"
            onClick={loadAppointments}
            disabled={loading}
            title="Refresh appointments"
            aria-label="Refresh appointments"
            className="p-2 rounded-xl bg-[#11150d] border border-[#28301b] text-[#d4af37] hover:bg-[#1a2013] transition cursor-pointer disabled:opacity-60 shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Appointments List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl bg-[#11150d] border border-[#242a17] animate-pulse"
            />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-3xl bg-[#11150d] border border-[#272e1a] p-12 text-center">
          <p className="text-base font-semibold text-[#f5f5f0]">No appointments found</p>
          <p className="text-xs text-[#9aa084] mt-1">
            Booked appointments will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((item) => {
            const hasClinicalRecord = Boolean(item.doctorNotes || item.prescription);
            const formattedDoctor = formatDoctorName(
              item.doctorId?.userId?.name || 'Specialist'
            );

            return (
              <div
                key={item._id}
                className="rounded-2xl bg-gradient-to-b from-[#14190f] to-[#0e120a] border border-[#28301b] p-5 sm:p-6 space-y-4 shadow-lg"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${
                          STATUS_BADGE[item.status] || STATUS_BADGE.pending
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#d6d6c8]">
                        <Calendar className="w-3.5 h-3.5 text-[#d4af37]" />
                        {item.appointmentDate}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#d6d6c8]">
                        <Clock className="w-3.5 h-3.5 text-[#d4af37]" />
                        {item.timeSlot}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <span className="inline-flex items-center gap-1.5 text-[#f5f5f0] font-semibold">
                        <Stethoscope className="w-4 h-4 text-[#d4af37]" />
                        {formattedDoctor} ({item.doctorId?.specialty || 'General'})
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#adb298] text-xs sm:text-sm">
                        <User className="w-4 h-4 text-[#d4af37]" />
                        Patient: {item.patientId?.name || 'Patient'}
                      </span>
                    </div>

                    {item.symptoms && (
                      <p className="text-xs text-[#9aa084]">
                        Symptoms: {item.symptoms}
                      </p>
                    )}
                  </div>

                  {/* Role-Aware Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(user?.role === 'doctor' || user?.role === 'admin') &&
                      item.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(item._id, 'confirmed')}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/30 inline-flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Confirm
                        </button>
                      )}

                    {(user?.role === 'doctor' || user?.role === 'admin') &&
                      item.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => openPrescriptionModal(item, true)}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#d4af37] text-[#090b08] hover:bg-[#e5c158] inline-flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Complete & Prescribe
                        </button>
                      )}

                    {(user?.role === 'doctor' || user?.role === 'admin') &&
                      item.status === 'completed' && (
                        <button
                          type="button"
                          onClick={() => openPrescriptionModal(item, false)}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#222916] text-[#d4af37] border border-[#d4af37]/40 hover:bg-[#2d361d] inline-flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <ClipboardList className="w-3.5 h-3.5" />
                          Edit Rx / Notes
                        </button>
                      )}

                    {hasClinicalRecord && (
                      <button
                        type="button"
                        onClick={() => handlePrintPrescription(item)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#181d12] text-[#f5f5f0] border border-[#323b20] hover:border-[#d4af37]/50 inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-[#d4af37]" />
                        Print Rx
                      </button>
                    )}

                    {item.status !== 'cancelled' && item.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(item)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-950/50 text-red-300 border border-red-500/30 hover:bg-red-950/80 inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Clinical Summary / Prescription Card */}
                {hasClinicalRecord && (
                  <div className="pt-4 border-t border-[#1f2614] grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {item.doctorNotes && (
                      <div className="rounded-xl bg-[#0a0d08] border border-[#242c17] p-4">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d4af37] block mb-1.5">
                          Diagnosis & Consultation Notes
                        </span>
                        <p className="text-xs text-[#d6d6c8] whitespace-pre-wrap leading-relaxed">
                          {item.doctorNotes}
                        </p>
                      </div>
                    )}

                    {item.prescription && (
                      <div className="rounded-xl bg-[#0a0d08] border border-[#242c17] p-4">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d4af37] block mb-1.5">
                          Rx / Digital Prescription
                        </span>
                        <p className="text-xs text-[#f5f5f0] whitespace-pre-wrap leading-relaxed">
                          {item.prescription}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Custom Confirm Cancel Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#12160e] border border-[#343e21] p-6 shadow-2xl">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-red-950/70 border border-red-500/40 flex items-center justify-center text-red-300 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#d4af37]">
                  Confirm Cancellation
                </span>
                <h3 className="text-lg font-bold text-[#f5f5f0] mt-0.5">
                  Cancel this appointment?
                </h3>
                <p className="text-xs text-[#adb298] mt-1.5 leading-relaxed">
                  Appointment with{' '}
                  <span className="text-[#f5f5f0] font-medium">
                    {formatDoctorName(
                      cancelTarget.doctorId?.userId?.name || 'Specialist'
                    )}
                  </span>{' '}
                  on{' '}
                  <span className="text-[#f5f5f0]">
                    {cancelTarget.appointmentDate}
                  </span>{' '}
                  at{' '}
                  <span className="text-[#d4af37] font-medium">
                    {cancelTarget.timeSlot}
                  </span>{' '}
                  will be marked as cancelled.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 mt-6">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#c5c7b7] bg-[#181d12] border border-[#2a311c] hover:text-white transition cursor-pointer"
              >
                Keep Slot
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-500 disabled:opacity-60 transition cursor-pointer"
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Prescription & Consultation Notes Modal */}
      {activeRxModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#12160e] border border-[#343e21] p-6 shadow-2xl">
            <div className="flex items-start justify-between pb-4 border-b border-[#232916]">
              <div>
                <span className="text-xs font-semibold text-[#d4af37] uppercase tracking-wider">
                  Clinical Consultation Record
                </span>
                <h3 className="text-lg font-bold text-[#f5f5f0] mt-0.5">
                  Patient: {activeRxModal.patientId?.name || 'Patient'}
                </h3>
                <p className="text-xs text-[#9aa084] mt-0.5">
                  {activeRxModal.appointmentDate} • {activeRxModal.timeSlot}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRxModal(null)}
                className="p-1.5 rounded-lg text-[#9aa084] hover:text-[#f5f5f0] hover:bg-[#1d2314] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePrescription} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
                  Diagnosis & Consultation Notes
                </label>
                <textarea
                  rows={3}
                  value={rxForm.doctorNotes}
                  onChange={(e) =>
                    setRxForm((prev) => ({ ...prev, doctorNotes: e.target.value }))
                  }
                  placeholder="e.g., Mild seasonal hypertension. BP 135/85 mmHg. Advised low-sodium diet and 30 min daily walk."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2b321c] text-sm text-[#f5f5f0] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
                  Prescription (Rx Medications & Dosage)
                </label>
                <textarea
                  rows={4}
                  value={rxForm.prescription}
                  onChange={(e) =>
                    setRxForm((prev) => ({ ...prev, prescription: e.target.value }))
                  }
                  placeholder="1. Tab. Napa Extend 665mg — 1+0+1 after meal (5 days)&#10;2. Cap. Seclo 20mg — 1+0+0 before breakfast (14 days)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090b08] border border-[#2b321c] text-sm text-[#f5f5f0] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveRxModal(null)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#c5c7b7] bg-[#181d12] border border-[#2a311c] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRx}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#d4af37] text-[#090b08] hover:bg-[#e5c158] disabled:opacity-60 cursor-pointer"
                >
                  {savingRx
                    ? 'Saving...'
                    : rxForm.markCompleted
                    ? 'Complete & Save Rx'
                    : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}