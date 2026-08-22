'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, ShieldAlert, ShieldCheck, AlertTriangle, XOctagon, ExternalLink } from 'lucide-react';
import RiskScore from './RiskScore';
import { checkDomain } from '@/services/api';

export default function DomainAnalyzer() {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!domain.trim()) {
      setError('Please enter a domain name');
      return;
    }

    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9.-]*\.[a-zA-Z]{2,}$/;
    if (!domainRegex.test(domain.trim())) {
      setError('Please enter a valid domain (e.g., example.com)');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const data = await checkDomain(domain.trim());
      setResult(data);
    } catch (err) {
      setError('Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleAnalyze();
  };

  const getRiskMeterPosition = (score) => `${Math.min(score, 100)}%`;

  const getRecommendationConfig = (rec) => {
    const configs = {
      BLOCK: { icon: XOctagon, color: 'text-[#EF4444]', bg: 'bg-[#EF4444]/10', border: 'border-[#EF4444]/20' },
      MONITOR: { icon: AlertTriangle, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10', border: 'border-[#F59E0B]/20' },
      ALLOW: { icon: ShieldCheck, color: 'text-[#22C55E]', bg: 'bg-[#22C55E]/10', border: 'border-[#22C55E]/20' },
    };
    return configs[rec] || configs.MONITOR;
  };

  return (
    <div>
      {/* Search Input */}
      <div className="relative max-w-2xl mx-auto mb-10">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
          <input
            type="text"
            value={domain}
            onChange={(e) => { setDomain(e.target.value); setError(''); }}
            onKeyDown={handleKeyDown}
            placeholder="Enter a domain, e.g. example.com"
            className="w-full pl-12 pr-36 py-4 bg-[#0E1624]/50 backdrop-blur-xl border border-[#1B3045]/60 rounded-xl text-[#F8FAFC] placeholder-[#4B5563] focus:outline-none focus:border-[#00D9FF]/50 focus:ring-1 focus:ring-[#00D9FF]/20 transition-all duration-300 text-sm"
          />
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 bg-[#00D9FF] hover:bg-[#00B5D4] disabled:opacity-50 text-[#070B14] text-sm font-semibold rounded-lg transition-colors duration-200 flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing
              </>
            ) : (
              'Analyze Domain'
            )}
          </button>
        </div>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-sm text-[#EF4444]"
          >
            {error}
          </motion.p>
        )}
      </div>

      {/* Loading State */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-4 py-16"
          >
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-2 border-[#1B3045] rounded-full" />
              <div className="absolute inset-0 border-2 border-t-[#00D9FF] rounded-full animate-spin" />
              <ShieldAlert className="absolute inset-0 m-auto w-6 h-6 text-[#00D9FF]" />
            </div>
            <p className="text-sm text-[#94A3B8]">Analyzing domain threat profile...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result Card */}
      <AnimatePresence>
        {result && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-[#0E1624]/50 backdrop-blur-xl border border-[#1B3045]/60 rounded-xl overflow-hidden">
              {/* Header */}
              <div className="px-6 py-5 border-b border-[#1B3045] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <ShieldAlert className="w-4 h-4 text-[#EF4444]" />
                    <h3 className="text-lg font-semibold text-[#F8FAFC]">Threat Analysis Result</h3>
                  </div>
                  <p className="text-sm text-[#94A3B8] flex items-center gap-1">
                    {result.domain}
                    <ExternalLink className="w-3 h-3" />
                  </p>
                </div>
                <div>
                  {(() => {
                    const recConfig = getRecommendationConfig(result.recommendation);
                    const RecIcon = recConfig.icon;
                    return (
                      <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${recConfig.bg} border ${recConfig.border}`}>
                        <RecIcon className={`w-4 h-4 ${recConfig.color}`} />
                        <span className={`text-sm font-semibold ${recConfig.color}`}>
                          {result.recommendation}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Risk Score */}
                  <div className="flex flex-col items-center gap-4">
                    <RiskScore score={result.riskScore} size="lg" />
                    <p className="text-xs text-[#94A3B8]">out of 100</p>
                  </div>

                  {/* Details */}
                  <div className="md:col-span-2 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-3 rounded-lg bg-[#0A1018]/50 backdrop-blur-lg border border-[#1B3045]/60">
                        <p className="text-xs text-[#94A3B8] mb-1">Classification</p>
                        <p className="text-sm font-medium text-[#EF4444]">{result.classification}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-[#0A1018]/50 backdrop-blur-lg border border-[#1B3045]/60">
                        <p className="text-xs text-[#94A3B8] mb-1">Threat Intelligence</p>
                        <p className="text-sm font-medium text-[#F8FAFC]">{result.threatIntel}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-[#0A1018]/50 backdrop-blur-lg border border-[#1B3045]/60">
                        <p className="text-xs text-[#94A3B8] mb-1">AI/ML Prediction</p>
                        <p className="text-sm font-medium text-[#F59E0B]">{result.aiPrediction}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-[#0A1018]/50 backdrop-blur-lg border border-[#1B3045]/60">
                        <p className="text-xs text-[#94A3B8] mb-1">Domain Age</p>
                        <p className="text-sm font-medium text-[#F8FAFC]">{result.details.domainAge}</p>
                      </div>
                    </div>

                    {/* Risk Meter */}
                    <div className="mt-4">
                      <p className="text-xs text-[#94A3B8] mb-2">Risk Assessment</p>
                      <div className="relative h-2 rounded-full overflow-hidden bg-[#1B3045]">
                        <div
                          className="absolute inset-y-0 left-0 rounded-full"
                          style={{
                            width: getRiskMeterPosition(result.riskScore),
                            background: `linear-gradient(90deg, #22C55E 0%, #F59E0B 50%, #EF4444 100%)`,
                          }}
                        />
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-[10px] text-[#22C55E]">Safe</span>
                        <span className="text-[10px] text-[#F59E0B]">Suspicious</span>
                        <span className="text-[10px] text-[#EF4444]">Dangerous</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Indicators */}
                <div className="mt-8">
                  <p className="text-xs text-[#94A3B8] uppercase tracking-wider font-medium mb-3">
                    Threat Indicators
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {result.indicators.map((indicator, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between p-3 rounded-lg border ${
                          indicator.risk === 'high'
                            ? 'bg-[#EF4444]/[0.03] border-[#EF4444]/10'
                            : indicator.risk === 'medium'
                            ? 'bg-[#F59E0B]/[0.03] border-[#F59E0B]/10'
                            : 'bg-[#22C55E]/[0.03] border-[#22C55E]/10'
                        }`}
                      >
                        <span className="text-xs text-[#94A3B8]">{indicator.label}</span>
                        <span
                          className={`text-xs font-medium ${
                            indicator.risk === 'high'
                              ? 'text-[#EF4444]'
                              : indicator.risk === 'medium'
                              ? 'text-[#F59E0B]'
                              : 'text-[#22C55E]'
                          }`}
                        >
                          {indicator.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
