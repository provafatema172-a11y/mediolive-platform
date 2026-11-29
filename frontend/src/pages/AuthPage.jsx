import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  Phone,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  Stethoscope,
  HeartPulse,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  role: 'patient',
};

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleModeSwitch = (registerMode) => {
    setIsRegister(registerMode);
    setError('');
    setShowPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isRegister) {
        const payload = {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
          role: form.role,
        };
        const data = await register(payload);
        showToast(
          `Welcome, ${data?.user?.name || payload.name || 'Member'}! Account created.`,
          'success'
        );
      } else {
        const cleanEmail = form.email.trim();
        const data = await login({ email: cleanEmail, password: form.password });
        showToast(
          `Welcome back, ${data?.user?.name || 'User'}! Signed in successfully.`,
          'success'
        );
      }
      navigate('/');
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Authentication failed. Please try again.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#151a10] to-[#0d1009] border border-[#2f381e] p-7 sm:p-8 shadow-2xl">
        {/* Header */}
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#222916] text-[#d4af37] border border-[#d4af37]/35">
            <ShieldCheck className="w-3.5 h-3.5" />
            Role-Based Access
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#f5f5f0] mt-3 tracking-tight">
            {isRegister ? 'Create Your Account' : 'Welcome Back'}
          </h1>
          <p className="text-sm text-[#9aa084] mt-1 leading-relaxed">
            {isRegister
              ? 'Register as a patient or doctor to manage slots and consultations.'
              : 'Sign in to book appointments, check slots, or manage schedules.'}
          </p>
        </div>

        {/* Login / Register Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#090b08] border border-[#242b17] mb-6">
          <button
            type="button"
            onClick={() => handleModeSwitch(false)}
            className={`py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              !isRegister
                ? 'bg-[#d4af37] text-[#090b08] shadow-sm'
                : 'text-[#9aa084] hover:text-[#f5f5f0]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch(true)}
            className={`py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              isRegister
                ? 'bg-[#d4af37] text-[#090b08] shadow-sm'
                : 'text-[#9aa084] hover:text-[#f5f5f0]'
            }`}
          >
            Register
          </button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs sm:text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8c9278] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Dr. Rahman / Patient Name"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] placeholder:text-[#6e745c] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#8c9278] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+880 1XXX-XXXXXX"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] placeholder:text-[#6e745c] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
                  Account Role
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, role: 'patient' }))}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      form.role === 'patient'
                        ? 'bg-[#232b16] text-[#d4af37] border-[#d4af37]'
                        : 'bg-[#090b08] text-[#9aa084] border-[#262e18] hover:text-[#f5f5f0]'
                    }`}
                  >
                    <HeartPulse className="w-4 h-4" />
                    <span>Patient</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, role: 'doctor' }))}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      form.role === 'doctor'
                        ? 'bg-[#232b16] text-[#d4af37] border-[#d4af37]'
                        : 'bg-[#090b08] text-[#9aa084] border-[#262e18] hover:text-[#f5f5f0]'
                    }`}
                  >
                    <Stethoscope className="w-4 h-4" />
                    <span>Doctor</span>
                  </button>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8c9278] absolute left-3.5 top-3" />
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] placeholder:text-[#6e745c] focus:outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#c5c7b7] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8c9278] absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#090b08] border border-[#2a311c] text-sm text-[#f5f5f0] placeholder:text-[#6e745c] focus:outline-none focus:border-[#d4af37]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-[#8c9278] hover:text-[#d4af37] absolute right-3 top-2.5 p-0.5 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-[#d4af37] text-[#090b08] font-semibold text-sm hover:bg-[#e5c158] disabled:opacity-60 flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-[#d4af37]/10"
          >
            <span>
              {submitting
                ? 'Please wait...'
                : isRegister
                ? 'Create Account'
                : 'Sign In'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}