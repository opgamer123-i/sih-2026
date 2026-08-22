'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  UserPlus,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  CheckCircle2,
  AlertCircle,
  Loader2,
  User,
  Zap,
} from 'lucide-react';
import { registerUser } from '@/services/api';

const STRENGTH_LEVELS = [
  { label: 'Too short', color: '#EF4444', width: '20%' },
  { label: 'Weak', color: '#F97316', width: '40%' },
  { label: 'Fair', color: '#F59E0B', width: '60%' },
  { label: 'Strong', color: '#22C55E', width: '80%' },
  { label: 'Very Strong', color: '#00D9FF', width: '100%' },
];

function getPasswordStrength(password) {
  if (!password) return -1;
  if (password.length < 6) return 0;
  let score = 1;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score - 1, 4);
}

export default function AddUserModal({ open, onClose, onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const emailRef = useRef(null);

  const strength = getPasswordStrength(password);
  const passwordsMatch = password && confirmPassword && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  // Reset on open
  useEffect(() => {
    if (open) {
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setError('');
      setSuccess(false);
      setShowPassword(false);
      setShowConfirm(false);
      setTimeout(() => emailRef.current?.focus(), 150);
    }
  }, [open]);

  // Trap ESC key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && open) onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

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
      await registerUser(email, password);
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.(email);
        onClose();
      }, 1800);
    } catch (err) {
      setError(err.message || 'Failed to create user. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-md pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Glow orbs behind the card */}
              <div className="absolute -top-16 -left-16 w-64 h-64 bg-[#00D9FF]/10 rounded-full filter blur-[80px] pointer-events-none" />
              <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-[#3B82F6]/10 rounded-full filter blur-[80px] pointer-events-none" />

              <div
                className="relative rounded-2xl border border-[#1B3045] overflow-hidden shadow-2xl"
                style={{
                  background: 'linear-gradient(135deg, rgba(14,22,36,0.97) 0%, rgba(10,16,24,0.95) 100%)',
                  backdropFilter: 'blur(24px)',
                }}
              >
                {/* Header strip */}
                <div className="relative px-6 pt-6 pb-5 border-b border-[#1B3045]/70">
                  {/* Accent line */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#00D9FF]/0 via-[#00D9FF] to-[#3B82F6]/0" />

                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#00D9FF]/10 border border-[#00D9FF]/20">
                        <UserPlus className="w-5 h-5 text-[#00D9FF]" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-[#F8FAFC] leading-tight">Add New User</h2>
                        <p className="text-xs text-[#64748B] mt-0.5">Register a user account on DNSGuard</p>
                      </div>
                    </div>
                    <button
                      onClick={onClose}
                      className="flex items-center justify-center w-8 h-8 rounded-lg text-[#64748B] hover:text-[#F8FAFC] hover:bg-[#1B3045]/60 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Body */}
                <div className="px-6 py-6">
                  <AnimatePresence mode="wait">
                    {success ? (
                      /* Success state */
                      <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 300 }}
                        className="flex flex-col items-center gap-4 py-8 text-center"
                      >
                        <div className="relative flex items-center justify-center w-20 h-20">
                          <div className="absolute inset-0 rounded-full bg-[#22C55E]/10 animate-ping" />
                          <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/30">
                            <CheckCircle2 className="w-10 h-10 text-[#22C55E]" />
                          </div>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-[#F8FAFC]">User Created!</p>
                          <p className="text-sm text-[#94A3B8] mt-1">
                            <span className="text-[#00D9FF] font-mono">{email}</span> has been registered.
                          </p>
                        </div>
                      </motion.div>
                    ) : (
                      /* Form */
                      <motion.form
                        key="form"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onSubmit={handleSubmit}
                        className="space-y-5"
                      >
                        {/* Error banner */}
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

                        {/* Email field */}
                        <div>
                          <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                            Email Address
                          </label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                            <input
                              ref={emailRef}
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="user@example.com"
                              className="w-full pl-10 pr-4 py-3 rounded-lg text-sm text-[#F8FAFC] placeholder-[#64748B] bg-[#070B14] border border-[#1B3045] focus:outline-none focus:border-[#00D9FF] focus:ring-1 focus:ring-[#00D9FF]/30 transition-all"
                            />
                          </div>
                        </div>

                        {/* Password field */}
                        <div>
                          <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                            Password
                          </label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              required
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Min. 6 characters"
                              className="w-full pl-10 pr-11 py-3 rounded-lg text-sm text-[#F8FAFC] placeholder-[#64748B] bg-[#070B14] border border-[#1B3045] focus:outline-none focus:border-[#00D9FF] focus:ring-1 focus:ring-[#00D9FF]/30 transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((v) => !v)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#94A3B8] transition-colors"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>

                          {/* Strength meter */}
                          {password.length > 0 && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="mt-2.5 space-y-1.5"
                            >
                              <div className="h-1 rounded-full bg-[#1B3045] overflow-hidden">
                                <motion.div
                                  className="h-full rounded-full transition-all duration-500"
                                  animate={{
                                    width: strength >= 0 ? STRENGTH_LEVELS[strength].width : '0%',
                                    backgroundColor: strength >= 0 ? STRENGTH_LEVELS[strength].color : '#EF4444',
                                  }}
                                />
                              </div>
                              {strength >= 0 && (
                                <p className="text-xs font-medium" style={{ color: STRENGTH_LEVELS[strength].color }}>
                                  {STRENGTH_LEVELS[strength].label}
                                </p>
                              )}
                            </motion.div>
                          )}
                        </div>

                        {/* Confirm password */}
                        <div>
                          <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                            Confirm Password
                          </label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                            <input
                              type={showConfirm ? 'text' : 'password'}
                              required
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              placeholder="Re-enter password"
                              className={`w-full pl-10 pr-11 py-3 rounded-lg text-sm text-[#F8FAFC] placeholder-[#64748B] bg-[#070B14] border transition-all focus:outline-none focus:ring-1 ${
                                passwordsMismatch
                                  ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20'
                                  : passwordsMatch
                                  ? 'border-[#22C55E] focus:border-[#22C55E] focus:ring-[#22C55E]/20'
                                  : 'border-[#1B3045] focus:border-[#00D9FF] focus:ring-[#00D9FF]/30'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirm((v) => !v)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#94A3B8] transition-colors"
                            >
                              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                            {passwordsMatch && (
                              <CheckCircle2 className="absolute right-9 top-1/2 -translate-y-1/2 w-4 h-4 text-[#22C55E]" />
                            )}
                          </div>
                          {passwordsMismatch && (
                            <p className="mt-1.5 text-xs text-[#EF4444]">Passwords do not match</p>
                          )}
                        </div>

                        {/* Security note */}
                        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#00D9FF]/5 border border-[#00D9FF]/15">
                          <Shield className="w-4 h-4 text-[#00D9FF] shrink-0 mt-0.5" />
                          <p className="text-xs text-[#94A3B8] leading-relaxed">
                            The new user will be registered with standard access permissions. They can log in using the DNSGuard console.
                          </p>
                        </div>

                        {/* Submit */}
                        <button
                          type="submit"
                          disabled={loading || passwordsMismatch}
                          className="w-full relative flex items-center justify-center gap-2.5 py-3 px-4 rounded-lg font-bold text-sm text-[#070B14] bg-[#00D9FF] hover:bg-[#00C4E8] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-[#00D9FF]/20 overflow-hidden group"
                        >
                          {/* shine sweep on hover */}
                          <span className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-in-out" />
                          {loading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Creating Account...
                            </>
                          ) : (
                            <>
                              <Zap className="w-4 h-4" />
                              Create User Account
                            </>
                          )}
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
