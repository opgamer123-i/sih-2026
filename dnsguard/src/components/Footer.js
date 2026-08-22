'use client';

import { Shield } from 'lucide-react';
import { navLinks } from '@/data/mockData';

export default function Footer() {
  return (
    <footer className="border-t border-[#1B3045] bg-[#0A1018]">
      <div className="max-w-[1400px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <Shield className="w-6 h-6 text-[#00D9FF]" />
              <span className="text-lg font-semibold text-[#F8FAFC]">
                DNS<span className="text-[#00D9FF]">Guard</span>
              </span>
            </div>
            <p className="text-sm text-[#94A3B8] leading-relaxed max-w-xs">
              AI-Powered DNS Threat Intelligence & Filtering. 
              Built for secure internet access.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-[#64748B] hover:text-[#F8FAFC] transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Status */}
          <div>
            <h4 className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-4">
              System
            </h4>
            <div className="flex items-center gap-2 mb-3">
              <div className="relative">
                <div className="w-2 h-2 rounded-full bg-[#22C55E]" />
                <div className="absolute inset-0 w-2 h-2 rounded-full bg-[#22C55E] animate-ping opacity-50" />
              </div>
              <span className="text-sm text-[#22C55E]">All systems operational</span>
            </div>
            <p className="text-xs text-[#64748B]">
              Protecting DNS traffic 24/7
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#1B3045]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-[#64748B]">
              © {new Date().getFullYear()} DNSGuard. Built for secure internet access.
            </p>
            <p className="text-xs text-[#64748B]">
              AI-Powered DNS Threat Intelligence & Filtering
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
