'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown,
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Shield,
  ArrowRight,
  ShieldAlert,
  Fingerprint,
} from 'lucide-react';
import { loginAdmin } from '@/services/api';

export default function AdminLoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('dnsguard_token');
    const role  = localStorage.getItem('dnsguard_role');
    if (token && role === 'admin') router.push('/dashboard');
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginAdmin(email, password);
      if (data.user?.role && data.user.role !== 'admin') {
        throw new Error('Access denied. Admin privileges required.');
      }
      localStorage.setItem('dnsguard_token', data.token);
      localStorage.setItem('dnsguard_user', JSON.stringify(data.user));
      localStorage.setItem('dnsguard_role', 'admin');
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#070B14] flex flex-col lg:flex-row relative overflow-hidden">

      {/* Left fortified panel */}
      <div className="hidden lg:flex lg:w-[42%] flex-col justify-between p-12 relative overflow-hidden border-r border-[#F59E0B]/10">
        {/* Amber glows */}
        <div className="absolute -top-20 -left-20 w-[420px] h-[420px] bg-[#F59E0B]/6 rounded-full filter blur-[120px]" />
        <div className="absolute -bottom-20 right-0 w-[340px] h-[340px] bg-[#EF4444]/5 rounded-full filter blur-[100px]" />
        {/* Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#F59E0B/4_1px,transparent_1px),linear-gradient(to_bottom,#F59E0B/4_1px,transparent_1px)] bg-[size:3.5rem_3.5rem]" />

        {/* Brand */}
        <a href="/" className="relative z-10 flex items-center gap-3 group w-fit">
          <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 group-hover:border-[#F59E0B]/60 transition-colors">
            <Shield className="w-6 h-6 text-[#F59E0B]" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-[#F8FAFC]">
            DNS<span className="text-[#F59E0B]">Guard</span>
          </span>
        </a>

        {/* Center hero */}
        <div className="relative z-10 space-y-6">
          {/* Icon ring */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
            className="flex items-center justify-center w-24 h-24 rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/25 mb-6"
          >
            <Crown className="w-12 h-12 text-[#F59E0B]" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h1 className="text-4xl xl:text-5xl font-extrabold text-[#F8FAFC] leading-tight">
              Admin<br />
              <span
                style={{
                  background: 'linear-gradient(120deg, #F59E0B 0%, #EF4444 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Control Panel
              </span>
            </h1>
            <p className="mt-4 text-[#94A3B8] text-base leading-relaxed max-w-xs">
              Restricted access for authorised administrators only. All sessions are monitored and logged.
            </p>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.5 }}
            className="space-y-3"
          >
            {[
              'Manage user accounts & permissions',
              'View full system audit logs',
              'Control global DNS filtering rules',
              'Monitor all endpoint activity',
            ].map((f) => (
              <li key={f} className="flex items-center gap-3 text-sm text-[#94A3B8]">
                <ShieldAlert className="w-4 h-4 text-[#F59E0B] shrink-0" />
                {f}
              </li>
            ))}
          </motion.ul>
        </div>

        <div className="relative z-10 flex items-center gap-2">
          <Fingerprint className="w-4 h-4 text-[#4B5563]" />
          <p className="text-xs text-[#4B5563]">Secure admin portal — © 2026 DNSGuard AI</p>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-14 relative">
        {/* Mobile glows */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#F59E0B]/5 rounded-full filter blur-[90px] pointer-events-none lg:hidden" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#EF4444]/4 rounded-full filter blur-[90px] pointer-events-none lg:hidden" />

        <div className="relative z-10 w-full max-w-md">

          {/* Mobile brand */}
          <a href="/" className="lg:hidden flex justify-center items-center gap-2.5 mb-8">
            <Shield className="w-8 h-8 text-[#F59E0B]" />
            <span className="text-xl font-extrabold tracking-tight text-[#F8FAFC]">
              DNS<span className="text-[#F59E0B]">Guard</span>
            </span>
          </a>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Restricted access warning chip */}
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F59E0B]/8 border border-[#F59E0B]/22 text-xs font-semibold text-[#F59E0B] mb-5">
              <Crown className="w-4 h-4 shrink-0" />
              RESTRICTED — Authorised Admins Only
            </div>

            {/* Card */}
            <div
              className="rounded-2xl border border-[#F59E0B]/22 overflow-hidden shadow-2xl"
              style={{
                background: 'linear-gradient(145deg, rgba(14,22,36,0.97) 0%, rgba(10,16,24,0.93) 100%)',
                backdropFilter: 'blur(24px)',
                boxShadow: '0 0 40px rgba(245,158,11,0.06)',
              }}
            >
              {/* Amber top bar */}
              <div className="h-[2px] bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent" />

              <div className="px-8 py-8">
                <h2 className="text-2xl font-extrabold text-[#F8FAFC] mb-1">Admin Sign In</h2>
                <p className="text-sm text-[#94A3B8] mb-6">
                  Enter your privileged credentials below.
                </p>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/25 mb-5"
                    >
                      <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0" />
                      <span className="text-sm text-[#EF4444]">{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Email */}
                  <div>
                    <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                      Admin Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@dnsguard.io"
                        className="w-full pl-10 pr-4 py-3 rounded-lg text-sm text-[#F8FAFC] placeholder-[#4B5563] bg-[#070B14] border border-[#1B3045] focus:outline-none focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B]/25 transition-all"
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
                        type={showPass ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-11 py-3 rounded-lg text-sm text-[#F8FAFC] placeholder-[#4B5563] bg-[#070B14] border border-[#1B3045] focus:outline-none focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B]/25 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#94A3B8] transition-colors"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full relative flex items-center justify-center gap-2.5 py-3.5 rounded-lg font-bold text-sm text-[#070B14] bg-[#F59E0B] hover:bg-[#D97706] shadow-lg shadow-[#F59E0B]/25 overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 mt-2"
                  >
                    <span className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-in-out" />
                    {loading ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Authenticating…</>
                    ) : (
                      <><Crown className="w-4 h-4" /> Access Admin Panel <ArrowRight className="w-4 h-4" /></>
                    )}
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t border-[#1B3045]/60 text-center space-y-2">
                  <p className="text-xs text-[#4B5563]">
                    Not an admin?{' '}
                    <a href="/login" className="text-[#00D9FF] font-semibold hover:underline">
                      Go to User Login
                    </a>
                  </p>
                  <p className="text-[11px] text-[#374151]">
                    All admin sessions are monitored and logged for security.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
