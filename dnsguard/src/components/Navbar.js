'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Menu,
  X,
  User,
  CheckCircle,
  AlertCircle,
  LogOut
} from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('dnsguard_token');
    const userData = localStorage.getItem('dnsguard_user');
    setIsAuthenticated(!!token);
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const links = isAuthenticated
    ? [
        { label: 'Console', href: '/dashboard' },
        { label: 'Configure DNS', href: '/dashboard#dns-setup-card' },
      ]
    : [
        { label: 'Features', href: '/#hero' },
        { label: 'Domain Checker', href: '/#domain-checker' },
        { label: 'Setup Guide', href: '/#dns-setup' },
      ];

  const handleUserClick = () => {
    if (isAuthenticated) {
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('dnsguard_token');
    localStorage.removeItem('dnsguard_user');
    setIsAuthenticated(false);
    setUser(null);
    router.push('/login');
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#070B14]/90 backdrop-blur-xl border-b border-[#1B3045]/60'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5 group">
            <div className="relative">
              <Shield className="w-7 h-7 text-[#00D9FF] transition-colors duration-300 group-hover:text-[#00B5D4]" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-[#F8FAFC]">
              DNS<span className="text-[#00D9FF]">Guard</span>
            </span>
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="px-3.5 py-2 text-sm text-[#94A3B8] hover:text-[#F8FAFC] transition-colors duration-200 rounded-lg hover:bg-[#1B3045]/40"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${
              isAuthenticated 
                ? 'bg-[#22C55E]/10 border border-[#22C55E]/20 text-[#22C55E]' 
                : 'bg-[#64748B]/10 border border-[#64748B]/20 text-[#94A3B8]'
            }`}>
              <CheckCircle className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">{isAuthenticated ? 'Protected' : 'Unprotected'}</span>
            </div>
            
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleUserClick}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-[#1B3045] hover:bg-[#142236]/40 text-[#94A3B8] hover:text-[#F8FAFC] text-sm transition-colors duration-200"
                >
                  <User className="w-4 h-4 text-[#00D9FF]" />
                  <span>Console</span>
                </button>
                <button 
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors duration-200"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleUserClick}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#00D9FF] hover:bg-[#00B5D4] text-[#070B14] text-sm font-semibold transition-colors duration-200"
              >
                <User className="w-4 h-4" />
                Sign In
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1B3045]/40 transition-colors duration-200"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-[#0A1018]/95 backdrop-blur-xl border-b border-[#1B3045]"
          >
            <div className="px-6 py-4 space-y-1">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 text-sm text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg hover:bg-[#1B3045]/40 transition-colors duration-200"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 mt-3 border-t border-[#1B3045] flex items-center justify-between">
                <div className={`flex items-center gap-2 px-3 py-2 ${
                  isAuthenticated ? 'text-[#22C55E]' : 'text-[#94A3B8]'
                }`}>
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium">{isAuthenticated ? 'Protected' : 'Unprotected'}</span>
                </div>
                {isAuthenticated ? (
                  <button
                    onClick={() => { setMobileOpen(false); handleLogout(); }}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => { setMobileOpen(false); handleUserClick(); }}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm text-[#00D9FF] hover:bg-[#00D9FF]/10 rounded-lg transition-colors"
                  >
                    <User className="w-4 h-4" /> Sign In
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

