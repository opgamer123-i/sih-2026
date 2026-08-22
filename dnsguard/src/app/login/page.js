'use client';

import { useState, useEffect } from 'react';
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
  User,
  Crown,
  ArrowRight,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { loginUser, loginAdmin } from '@/services/api';

const TABS = [
  {
    id: 'user',
    label: 'User Login',
    icon: User,
    accent: '#00D9FF',
    accentDim: 'rgba(0,217,255,0.08)',
    accentBorder: 'rgba(0,217,255,0.25)',
    glow1: 'rgba(0,217,255,0.06)',
    glow2: 'rgba(59,130,246,0.06)',
    description: 'Sign in to your personal DNS monitoring console',
    btnClass: 'bg-[#00D9FF] hover:bg-[#00C4E8] text-[#070B14] shadow-[#00D9FF]/25',
    redirect: '/dashboard',
  },
  {
    id: 'admin',
    label: 'Admin Login',
    icon: Crown,
    accent: '#F59E0B',
    accentDim: 'rgba(245,158,11,0.08)',
    accentBorder: 'rgba(245,158,11,0.28)',
    glow1: 'rgba(245,158,11,0.07)',
    glow2: 'rgba(239,68,68,0.05)',
    description: 'Access the privileged administration control panel',
    btnClass: 'bg-[#F59E0B] hover:bg-[#D97706] text-[#070B14] shadow-[#F59E0B]/25',
    redirect: '/dashboard',
  },
];

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('user');
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPass, setShowPass]   = useState(false);
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);
  const router = useRouter();

  const tab = TABS.find((t) => t.id === activeTab);

  useEffect(() => {
    const token = localStorage.getItem('dnsguard_token');
    if (token) router.push('/dashboard');
  }, [router]);

  // Clear error + form when switching tabs
  const switchTab = (id) => {
    setActiveTab(id);
    setError('');
    setEmail('');
    setPassword('');
    setShowPass(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fn = activeTab === 'admin' ? loginAdmin : loginUser;
      const data = await fn(email, password);

      // For admin login, verify role if the API returns it
      if (activeTab === 'admin' && data.user?.role && data.user.role !== 'admin') {
        throw new Error('Access denied. This account does not have admin privileges.');
      }

      localStorage.setItem('dnsguard_token', data.token);
      localStorage.setItem('dnsguard_user', JSON.stringify(data.user));
      localStorage.setItem('dnsguard_role', activeTab);
      router.push(tab.redirect);
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#070B14] flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">

      {/* Dynamic background glows — shift colour based on active tab */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full filter blur-[130px] pointer-events-none"
        animate={{ backgroundColor: tab.glow1 }}
        transition={{ duration: 0.6 }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full filter blur-[110px] pointer-events-none"
        animate={{ backgroundColor: tab.glow2 }}
        transition={{ duration: 0.6 }}
      />

      {/* Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1B3045/10_1px,transparent_1px),linear-gradient(to_bottom,#1B3045/10_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">

        {/* Brand */}
        <a href="/" className="flex justify-center items-center gap-2.5 mb-8 group">
          <motion.div
            animate={{ borderColor: tab.accentBorder, backgroundColor: tab.accentDim }}
            transition={{ duration: 0.5 }}
            className="flex items-center justify-center w-11 h-11 rounded-xl border"
          >
            <Shield className="w-6 h-6" style={{ color: tab.accent }} />
          </motion.div>
          <span className="text-2xl font-extrabold tracking-tight text-[#F8FAFC]">
            DNS<motion.span animate={{ color: tab.accent }} transition={{ duration: 0.5 }}>Guard</motion.span>
          </span>
        </a>

        {/* Tab switcher */}
        <div className="relative flex rounded-xl bg-[#0E1624]/70 border border-[#1B3045] p-1 mb-6 gap-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => switchTab(t.id)}
                className={`relative flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200 z-10 ${
                  isActive ? 'text-[#070B14]' : 'text-[#64748B] hover:text-[#94A3B8]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="tab-bg"
                    className="absolute inset-0 rounded-lg"
                    style={{ backgroundColor: tab.accent }}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Card */}
        <motion.div
          layout
          className="rounded-2xl border overflow-hidden shadow-2xl"
          animate={{ borderColor: tab.accentBorder }}
          transition={{ duration: 0.5 }}
          style={{
            background: 'linear-gradient(145deg, rgba(14,22,36,0.97) 0%, rgba(10,16,24,0.93) 100%)',
            backdropFilter: 'blur(24px)',
          }}
        >
          {/* Top gradient bar */}
          <motion.div
            className="h-[2px]"
            animate={{
              background: `linear-gradient(90deg, transparent 0%, ${tab.accent} 50%, transparent 100%)`,
            }}
            transition={{ duration: 0.5 }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="px-8 py-8"
            >
              {/* Admin badge */}
              {activeTab === 'admin' && (
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-lg mb-5 border text-xs font-semibold"
                  style={{
                    backgroundColor: 'rgba(245,158,11,0.08)',
                    borderColor: 'rgba(245,158,11,0.22)',
                    color: '#F59E0B',
                  }}
                >
                  <Crown className="w-3.5 h-3.5 shrink-0" />
                  Privileged Access — Admin credentials required
                </div>
              )}

              <h2 className="text-xl font-extrabold text-[#F8FAFC] mb-1">
                {activeTab === 'admin' ? 'Admin Control Panel' : 'Welcome back'}
              </h2>
              <p className="text-sm text-[#94A3B8] mb-6">{tab.description}</p>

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
                    {activeTab === 'admin' ? 'Admin Email' : 'Email Address'}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={activeTab === 'admin' ? 'admin@dnsguard.io' : 'name@example.com'}
                      className="w-full pl-10 pr-4 py-3 rounded-lg text-sm text-[#F8FAFC] placeholder-[#4B5563] bg-[#070B14] border transition-all focus:outline-none focus:ring-1"
                      style={{
                        borderColor: '#1B3045',
                        '--tw-ring-color': tab.accent + '40',
                      }}
                      onFocus={(e) => { e.target.style.borderColor = tab.accent; }}
                      onBlur={(e) => { e.target.style.borderColor = '#1B3045'; }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">
                      Password
                    </label>
                    {activeTab === 'user' && (
                      <a href="#" className="text-xs font-medium hover:underline" style={{ color: tab.accent }}>
                        Forgot password?
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-11 py-3 rounded-lg text-sm text-[#F8FAFC] placeholder-[#4B5563] bg-[#070B14] border transition-all focus:outline-none focus:ring-1"
                      style={{ borderColor: '#1B3045' }}
                      onFocus={(e) => { e.target.style.borderColor = tab.accent; }}
                      onBlur={(e) => { e.target.style.borderColor = '#1B3045'; }}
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
                  className={`w-full relative flex items-center justify-center gap-2.5 py-3.5 rounded-lg font-bold text-sm transition-all duration-200 shadow-lg overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed mt-2 ${tab.btnClass}`}
                >
                  <span className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-in-out" />
                  {loading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
                  ) : (
                    <>
                      {activeTab === 'admin' ? <Crown className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                      {activeTab === 'admin' ? 'Access Admin Panel' : 'Sign In'}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Footer links */}
              {activeTab === 'user' && (
                <p className="mt-5 text-center text-sm text-[#64748B]">
                  Don't have an account?{' '}
                  <a href="/register" className="font-semibold transition-colors hover:underline" style={{ color: tab.accent }}>
                    Create one free
                  </a>
                </p>
              )}
              {activeTab === 'admin' && (
                <p className="mt-5 text-center text-xs text-[#4B5563]">
                  All admin actions are logged and audited.
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Bottom switcher hint */}
        <p className="mt-5 text-center text-xs text-[#4B5563]">
          {activeTab === 'user' ? (
            <>Are you an administrator?{' '}
              <button onClick={() => switchTab('admin')} className="text-[#F59E0B] font-semibold hover:underline">
                Use Admin Login →
              </button>
            </>
          ) : (
            <>Regular user?{' '}
              <button onClick={() => switchTab('user')} className="text-[#00D9FF] font-semibold hover:underline">
                Switch to User Login →
              </button>
            </>
          )}
        </p>
      </div>
    </main>
  );
}
