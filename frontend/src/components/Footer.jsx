import { Link } from 'react-router-dom';
import { Stethoscope, ShieldCheck, CalendarCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="border-t border-[#1e2414] bg-[#090b08] text-[#f5f5f0] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#1e2414]/80">
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#14190f] border border-[#d4af37]/35 flex items-center justify-center text-[#d4af37]">
                <Stethoscope className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold tracking-tight">
                Medi<span className="text-[#d4af37]">Olive</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-[#9ca287] max-w-md">
              Streamlined clinical appointment scheduling with specialty-matched specialists,
              real-time slot protection, role-based access, and instant digital prescriptions.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-[#858b72]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
                Role-Protected Access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarCheck className="w-3.5 h-3.5 text-[#d4af37]" />
                Conflict-Free Slots
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#d4af37]">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs text-[#a5ab90]">
              <li>
                <Link to="/specialists" className="hover:text-[#d4af37] transition-colors">
                  Find Specialists
                </Link>
              </li>
              <li>
                <Link to="/appointments" className="hover:text-[#d4af37] transition-colors">
                  Appointments
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#d4af37] transition-colors">
                  About Clinic
                </Link>
              </li>
              {user?.role === 'doctor' && (
                <li>
                  <Link to="/doctor/profile" className="hover:text-[#d4af37] transition-colors">
                    Doctor Profile
                  </Link>
                </li>
              )}
              {user?.role === 'admin' && (
                <li>
                  <Link to="/admin" className="hover:text-[#d4af37] transition-colors">
                    Admin Dashboard
                  </Link>
                </li>
              )}
              {!user && (
                <li>
                  <Link to="/auth" className="hover:text-[#d4af37] transition-colors">
                    Sign In / Register
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#d4af37]">
              Clinical Hours
            </h4>
            <ul className="space-y-2 text-xs text-[#a5ab90]">
              <li>Sat – Thu: 9:00 AM – 9:00 PM</li>
              <li>Friday: 2:00 PM – 8:00 PM</li>
              <li className="text-[#858b72]">Chattogram Clinical Center</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#858b72]">
          <span>
            Medi<span className="text-[#d4af37] font-semibold">Olive</span> Clinical Appointment Platform
          </span>
          <span>MERN Stack • JWT Role-Based Access • Conflict-Free Scheduling</span>
        </div>
      </div>
    </footer>
  );
}