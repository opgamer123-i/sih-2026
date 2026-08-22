'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  Zap,
  User,
} from 'lucide-react';
import { registerUser } from '@/services/api';

const STRENGTH_LEVELS = [
  { label: 'Too short', color: '#EF4444', bg: 'rgba(239,68,68,0.15)', pct: 20 },
  { label: 'Weak',      color: '#F97316', bg: 'rgba(249,115,22,0.15)', pct: 40 },
  { label: 'Fair',      color: '#F59E0B', bg: 'rgba(245,158,11,0.15)', pct: 60 },
  { label: 'Strong',    color: '#22C55E', bg: 'rgba(34,197,94,0.15)',  pct: 80 },
  { label: 'Excellent', color: '#00D9FF', bg: 'rgba(0,217,255,0.15)', pct: 100 },
];

function getStrength(pw) {
  if (!pw || pw.length < 6) return 0;
  let s = 1;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s - 1, 4);
}

const CHECKS = [
  { label: 'At least 6 characters', test: (p) => p.length >= 6 },
  { label: 'Uppercase & lowercase',  test: (p) => /[A-Z]/.test(p) && /[a-z]/.test(p) },
  { label: 'Number included',        test: (p) => /\d/.test(p) },
  { label: 'Special character',      test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export default function RegisterPage() {
  const [email, setEmail]                   = useState('');
  const [password, setPassword]             = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword]     = useState(false);
  const [showConfirm, setShowConfirm]       = useState(false);
  const [error, setError]                   = useState('');
  const [loading, setLoading]               = useState(false);
  const [success, setSuccess]               = useState(false);
  const router = useRouter();

  const strength = getStrength(password);
  const passwordsMatch  = password && confirmPassword && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  useEffect(() => {
    const token = localStorage.getItem('dnsguard_token');
    if (token) router.push('/dashboard');
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const data = await registerUser(email, password);
      localStorage.setItem('dnsguard_token', data.token);
      localStorage.setItem('dnsguard_user', JSON.stringify(data.user));
      setSuccess(true);
      setTimeout(() => router.push('/dashboard'), 1600);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#070B14] flex flex-col lg:flex-row relative overflow-hidden">

      {/* ─── Left decorative panel (desktop only) ─────────────────────────── */}
      <div className="hidden lg:flex lg:w-[44%] xl:w-[40%] flex-col justify-between p-12 relative overflow-hidden border-r border-[#1B3045]/60">
        {/* Layered glows */}
        <div className="absolute top-[-80px] left-[-80px] w-[480px] h-[480px] bg-[#00D9FF]/8 rounded-full filter blur-[120px]" />
        <div className="absolute bottom-[-80px] right-[-60px] w-[360px] h-[360px] bg-[#3B82F6]/8 rounded-full filter blur-[100px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1B3045/6_1px,transparent_1px),linear-gradient(to_bottom,#1B3045/6_1px,transparent_1px)] bg-[size:3.5rem_3.5rem]" />

        {/* Brand */}
        <a href="/" className="relative z-10 flex items-center gap-3 group w-fit">
          <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#00D9FF]/10 border border-[#00D9FF]/25 group-hover:border-[#00D9FF]/60 transition-colors">
            <Shield className="w-6 h-6 text-[#00D9FF]" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-[#F8FAFC]">
            DNS<span className="text-[#00D9FF]">Guard</span>
          </span>
        </a>

        {/* Tagline hero */}
        <div className="relative z-10 space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00D9FF]/10 border border-[#00D9FF]/20 text-[#00D9FF] text-xs font-semibold mb-5">
              <Zap className="w-3.5 h-3.5" /> AI-Powered DNS Protection
            </span>
            <h1 className="text-4xl xl:text-5xl font-extrabold text-[#F8FAFC] leading-tight">
              Secure your network<br />
              <span
                style={{
                  background: 'linear-gradient(120deg, #00D9FF 0%, #3B82F6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                in real time.
              </span>
            </h1>
            <p className="mt-4 text-[#94A3B8] text-base leading-relaxed max-w-sm">
              Join DNSGuard to monitor DNS traffic, block threats, and protect every device on your network with AI-driven intelligence.
            </p>
          </motion.div>

          {/* Feature bullets */}
          <motion.ul
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="space-y-3"
          >
            {[
              'Real-time DNS query monitoring',
              'AI threat detection & classification',
              'Custom domain block / allow rules',
              'Multi-device endpoint management',
            ].map((feat) => (
              <li key={feat} className="flex items-center gap-3 text-sm text-[#94A3B8]">
                <CheckCircle2 className="w-4 h-4 text-[#00D9FF] shrink-0" />
                {feat}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Footer note */}
        <p className="relative z-10 text-xs text-[#64748B]">
          © 2026 DNSGuard AI — SIH Project
        </p>
      </div>

      {/* ─── Right: form panel ────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-14 relative">
        {/* Mobile glows */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#00D9FF]/5 rounded-full filter blur-[90px] pointer-events-none lg:hidden" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#3B82F6]/5 rounded-full filter blur-[90px] pointer-events-none lg:hidden" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1B3045/8_1px,transparent_1px),linear-gradient(to_bottom,#1B3045/8_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none lg:hidden" />

        <div className="relative z-10 w-full max-w-md">
          {/* Mobile brand */}
          <a href="/" className="lg:hidden flex justify-center items-center gap-2.5 mb-8 group">
            <Shield className="w-8 h-8 text-[#00D9FF]" />
            <span className="text-xl font-extrabold tracking-tight text-[#F8FAFC]">
              DNS<span className="text-[#00D9FF]">Guard</span>
            </span>
          </a>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Card */}
            <div
              className="rounded-2xl border border-[#1B3045] overflow-hidden shadow-2xl"
              style={{
                background: 'linear-gradient(145deg, rgba(14,22,36,0.96) 0%, rgba(10,16,24,0.92) 100%)',
                backdropFilter: 'blur(20px)',
              }}
            >
              {/* Top accent bar */}
              <div className="h-[2px] bg-gradient-to-r from-[#00D9FF]/0 via-[#00D9FF] to-[#3B82F6]/0" />

              <div className="px-8 pt-8 pb-3">
                <h2 className="text-2xl font-extrabold text-[#F8FAFC]">Create your account</h2>
                <p className="text-sm text-[#94A3B8] mt-1.5">
                  Already have one?{' '}
                  <a href="/login" className="text-[#00D9FF] font-semibold hover:text-[#00C4E8] transition-colors">
                    Sign in instead
                  </a>
                </p>
              </div>

              <div className="px-8 pb-8 pt-5">
                <AnimatePresence mode="wait">
                  {success ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 280 }}
                      className="flex flex-col items-center gap-4 py-10 text-center"
                    >
                      <div className="relative flex items-center justify-center w-20 h-20">
                        <div className="absolute inset-0 rounded-full bg-[#22C55E]/10 animate-ping" />
                        <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/30">
                          <CheckCircle2 className="w-10 h-10 text-[#22C55E]" />
                        </div>
                      </div>
                      <div>
                        <p className="text-xl font-bold text-[#F8FAFC]">Account Created!</p>
                        <p className="text-sm text-[#94A3B8] mt-2">Redirecting to your dashboard…</p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onSubmit={handleSubmit}
                      className="space-y-5"
                    >
                      {/* Error */}
                      <AnimatePresence>
                        {error && (
                          <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/25"
                          >
                            <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0" />
                            <span className="text-sm text-[#EF4444]">{error}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Email */}
                      <div>
                        <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                          Email Address
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                          <input
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="w-full pl-10 pr-4 py-3 rounded-lg text-sm text-[#F8FAFC] placeholder-[#64748B] bg-[#070B14] border border-[#1B3045] focus:outline-none focus:border-[#00D9FF] focus:ring-1 focus:ring-[#00D9FF]/25 transition-all"
                          />
                        </div>
                      </div>

                      {/* Password */}
                      <div>
                        <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                          Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 6 characters"
                            className="w-full pl-10 pr-11 py-3 rounded-lg text-sm text-[#F8FAFC] placeholder-[#64748B] bg-[#070B14] border border-[#1B3045] focus:outline-none focus:border-[#00D9FF] focus:ring-1 focus:ring-[#00D9FF]/25 transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#94A3B8] transition-colors"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>

                        {/* Strength bar */}
                        {password.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-3 space-y-2"
                          >
                            {/* Segmented bar */}
                            <div className="flex gap-1">
                              {[0,1,2,3,4].map((i) => (
                                <motion.div
                                  key={i}
                                  className="h-1.5 flex-1 rounded-full transition-colors duration-400"
                                  animate={{
                                    backgroundColor: i <= strength
                                      ? STRENGTH_LEVELS[strength].color
                                      : '#1B3045',
                                  }}
                                />
                              ))}
                            </div>
                            <div className="flex items-center justify-between">
                              <span
                                className="text-xs font-semibold"
                                style={{ color: STRENGTH_LEVELS[strength].color }}
                              >
                                {STRENGTH_LEVELS[strength].label}
                              </span>
                              <span className="text-xs text-[#64748B]">{strength + 1}/5</span>
                            </div>

                            {/* Checklist */}
                            <div className="grid grid-cols-2 gap-1.5 mt-1">
                              {CHECKS.map((c) => {
                                const ok = c.test(password);
                                return (
                                  <div key={c.label} className="flex items-center gap-1.5">
                                    <CheckCircle2
                                      className="w-3 h-3 shrink-0 transition-colors"
                                      style={{ color: ok ? '#22C55E' : '#374151' }}
                                    />
                                    <span className={`text-[11px] transition-colors ${ok ? 'text-[#94A3B8]' : 'text-[#4B5563]'}`}>
                                      {c.label}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </div>

                      {/* Confirm password */}
                      <div>
                        <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                          Confirm Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                          <input
                            type={showConfirm ? 'text' : 'password'}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter your password"
                            className={`w-full pl-10 pr-11 py-3 rounded-lg text-sm text-[#F8FAFC] placeholder-[#64748B] bg-[#070B14] border transition-all focus:outline-none focus:ring-1 ${
                              passwordsMismatch
                                ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20'
                                : passwordsMatch
                                ? 'border-[#22C55E] focus:border-[#22C55E] focus:ring-[#22C55E]/20'
                                : 'border-[#1B3045] focus:border-[#00D9FF] focus:ring-[#00D9FF]/25'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirm((v) => !v)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#94A3B8] transition-colors"
                          >
                            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          {passwordsMatch && (
                            <CheckCircle2 className="absolute right-10 top-1/2 -translate-y-1/2 w-4 h-4 text-[#22C55E]" />
                          )}
                        </div>
                        <AnimatePresence>
                          {passwordsMismatch && (
                            <motion.p
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              className="mt-1.5 text-xs text-[#EF4444]"
                            >
                              Passwords do not match
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Submit */}
                      <button
                        type="submit"
                        disabled={loading || (confirmPassword.length > 0 && passwordsMismatch)}
                        className="w-full relative flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-lg font-bold text-sm text-[#070B14] bg-[#00D9FF] hover:bg-[#00C4E8] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-[#00D9FF]/25 overflow-hidden group mt-2"
                      >
                        {/* shimmer */}
                        <span className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-in-out" />
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Creating Account…
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4" />
                            Create Secure Account
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>

                      <p className="text-center text-[11px] text-[#4B5563] leading-relaxed pt-1">
                        By registering you accept our usage policy.<br />
                        Your DNS data is isolated to your account.
                      </p>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
