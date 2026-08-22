'use client';

import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Shield, ArrowRight, Activity, Lock, Globe, Server } from 'lucide-react';

const HeroScrollAnimation = dynamic(
  () => import('@/components/HeroScrollAnimation'),
  { ssr: false }
);

import Navbar from '@/components/Navbar';
import SectionHeader from '@/components/SectionHeader';
import DomainAnalyzer from '@/components/DomainAnalyzer';
import DNSSetupCard from '@/components/DNSSetupCard';
import Footer from '@/components/Footer';

export default function Home() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('dnsguard_token');
    setIsAuthenticated(!!token);
  }, []);

  return (
    <>
      <Navbar />

      {/* ========== HERO SECTION — GSAP ScrollTrigger Frame Animation ========== */}
      <section id="hero" className="relative overflow-hidden" style={{ height: '300vh' }}>
        <HeroScrollAnimation />
      </section>

      {/* ========== MAIN CONTENT WITH CYBER BACKGROUND ========== */}
      <div
        className="relative"
        style={{
          backgroundImage: 'url(/cyber-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-[#070B14]/85 pointer-events-none" />

        {/* Content sits above the overlay */}
        <div className="relative z-10">
          
          {/* ========== PLATFORM INTRODUCTION & CALL TO ACTION ========== */}
          <section className="py-20 max-w-[1400px] mx-auto px-6 border-b border-[#1B3045]/40">
            <div className="text-center max-w-3xl mx-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00D9FF]/10 border border-[#00D9FF]/20 text-[#00D9FF] text-xs font-semibold mb-6"
              >
                <Activity className="w-3.5 h-3.5" /> Next-Generation DNS Protection
              </motion.div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#F8FAFC] leading-tight">
                Protect your network with <span className="text-[#00D9FF]">AI-powered DNS filtering</span>
              </h2>
              
              <p className="text-[#94A3B8] text-base sm:text-lg mt-6 leading-relaxed">
                DNSGuard AI intercept queries, detects phishing, blocks malware domains in microseconds, and gives you a real-time, user-isolated dashboard to monitor security status.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => router.push(isAuthenticated ? '/dashboard' : '/login')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#00D9FF] hover:bg-[#00B5D4] text-[#070B14] font-bold rounded-lg transition-colors shadow-lg shadow-[#00D9FF]/20"
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Access Security Console'}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#dns-setup"
                  className="inline-flex items-center justify-center px-6 py-3 border border-[#1B3045] hover:bg-[#142236]/30 text-[#F8FAFC] font-semibold rounded-lg transition-colors"
                >
                  Configure DNS Settings
                </a>
              </div>
            </div>

            {/* Core Features cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
              <div className="bg-[#0E1624]/30 border border-[#1B3045]/40 rounded-xl p-6 hover:border-[#00D9FF]/40 transition-colors">
                <Globe className="w-8 h-8 text-[#00D9FF] mb-4" />
                <h4 className="text-lg font-bold text-[#F8FAFC] mb-2">Microsecond Resolution</h4>
                <p className="text-sm text-[#94A3B8] leading-relaxed">
                  Fast UDP resolver with thread-safe cache lookup ensuring zero-latency protection.
                </p>
              </div>

              <div className="bg-[#0E1624]/30 border border-[#1B3045]/40 rounded-xl p-6 hover:border-[#3B82F6]/40 transition-colors">
                <Shield className="w-8 h-8 text-[#3B82F6] mb-4" />
                <h4 className="text-lg font-bold text-[#F8FAFC] mb-2">Dynamic Threat Intelligence</h4>
                <p className="text-sm text-[#94A3B8] leading-relaxed">
                  Blocks malware, phishing, and scam domains dynamically using global intelligence.
                </p>
              </div>

              <div className="bg-[#0E1624]/30 border border-[#1B3045]/40 rounded-xl p-6 hover:border-[#22C55E]/40 transition-colors">
                <Lock className="w-8 h-8 text-[#22C55E] mb-4" />
                <h4 className="text-lg font-bold text-[#F8FAFC] mb-2">Isolated Control Console</h4>
                <p className="text-sm text-[#94A3B8] leading-relaxed">
                  Configure custom overrides, manage endpoint devices, and view stats securely.
                </p>
              </div>
            </div>
          </section>

          {/* ========== DOMAIN CHECKER ========== */}
          <section id="domain-checker" className="py-16 sm:py-20 bg-[#0A1018]/50">
            <div className="max-w-[1400px] mx-auto px-6">
              <SectionHeader
                title="Domain Threat Analyzer"
                subtitle="Analyze a domain using threat intelligence and AI-powered threat detection."
                align="center"
              />
              <DomainAnalyzer />
            </div>
          </section>

          {/* ========== DNS SETUP ========== */}
          <section id="dns-setup" className="py-16 sm:py-20">
            <div className="max-w-[1400px] mx-auto px-6">
              <SectionHeader
                title="Connect to DNSGuard"
                subtitle="Protect your device by routing DNS requests through our secure DNS infrastructure."
              />
              <DNSSetupCard />
            </div>
          </section>

          <Footer />
        </div>
      </div>
    </>
  );
}
