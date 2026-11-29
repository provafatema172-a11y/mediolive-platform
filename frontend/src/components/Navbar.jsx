import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Stethoscope, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/auth');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
      isActive
        ? 'bg-[#1b2213] text-[#d4af37] border border-[#d4af37]/35'
        : 'text-[#b5baa0] hover:text-[#f5f5f0] hover:bg-[#14190f]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#1e2414] bg-[#090b08]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#14190f] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37]">
            <Stethoscope className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-[#f5f5f0]">
            Medi<span className="text-[#d4af37]">Olive</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          {!isAdmin && (
            <>
              <NavLink to="/specialists" className={navLinkClass}>
                Specialists
              </NavLink>
              <NavLink to="/about" className={navLinkClass}>
                About
              </NavLink>
            </>
          )}
          {user && (
            <NavLink to="/appointments" className={navLinkClass}>
              Appointments
            </NavLink>
          )}
          {user?.role === 'doctor' && (
            <NavLink to="/doctor/profile" className={navLinkClass}>
              Doctor Profile
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        {/* Auth / User */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <div className="text-right">
                <div className="text-xs font-semibold text-[#f5f5f0]">
                  {user.name || 'Member'}
                </div>
                <div className="text-[11px] uppercase tracking-wider text-[#d4af37]">
                  {user.role || 'user'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#2a331d] bg-[#13180e] text-xs text-[#d8dcc8] hover:border-[#d4af37]/50 hover:text-[#d4af37] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="px-4 py-2 rounded-xl bg-[#d4af37] text-[#090b08] text-xs font-semibold hover:bg-[#e1be49] transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl border border-[#222917] text-[#d4af37]"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden border-t border-[#1e2414] bg-[#0c0f0a] px-4 py-4 space-y-2">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/" end className={navLinkClass} onClick={() => setOpen(false)}>
              Home
            </NavLink>
            {!isAdmin && (
              <>
                <NavLink
                  to="/specialists"
                  className={navLinkClass}
                  onClick={() => setOpen(false)}
                >
                  Specialists
                </NavLink>
                <NavLink
                  to="/about"
                  className={navLinkClass}
                  onClick={() => setOpen(false)}
                >
                  About
                </NavLink>
              </>
            )}
            {user && (
              <NavLink
                to="/appointments"
                className={navLinkClass}
                onClick={() => setOpen(false)}
              >
                Appointments
              </NavLink>
            )}
            {user?.role === 'doctor' && (
              <NavLink
                to="/doctor/profile"
                className={navLinkClass}
                onClick={() => setOpen(false)}
              >
                Doctor Profile
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setOpen(false)}>
                Admin
              </NavLink>
            )}
          </div>
          <div className="pt-2 border-t border-[#1e2414]">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#2a331d] text-xs text-[#f5f5f0] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-[#d4af37]" />
                Sign Out
              </button>
            ) : (
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="block text-center w-full px-4 py-2 rounded-xl bg-[#d4af37] text-[#090b08] text-xs font-semibold"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}