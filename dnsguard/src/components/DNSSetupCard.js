'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Copy,
  Check,
  Loader2,
  CheckCircle,
  Server,
} from 'lucide-react';
import { dnsSetupConfig, connectionStatus as defaultConnectionStatus } from '@/data/mockData';
import { testDNSConnection } from '@/services/api';

const iconMap = { Monitor, Smartphone, Tablet, Laptop };

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded-md hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC] transition-colors duration-200"
    >
      {copied ? (
        <Check className="w-4 h-4 text-[#22C55E]" />
      ) : (
        <Copy className="w-4 h-4" />
      )}
    </button>
  );
}

export default function DNSSetupCard() {
  const [activePlatform, setActivePlatform] = useState('windows');
  const [testing, setTesting] = useState(false);
  const [connectionResults, setConnectionResults] = useState(null);

  const handleTestConnection = async () => {
    setTesting(true);
    setConnectionResults(null);
    try {
      const results = await testDNSConnection();
      setConnectionResults(results);
    } catch {
      setConnectionResults(defaultConnectionStatus.map((s) => ({ ...s, status: false })));
    } finally {
      setTesting(false);
    }
  };

  const platform = dnsSetupConfig.platforms.find((p) => p.id === activePlatform);
  const PlatformIcon = iconMap[platform?.icon] || Monitor;

  return (
    <div className="space-y-8">
      {/* DNS Server Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div className="bg-[#0E1624]/50 backdrop-blur-xl border border-[#1B3045]/60 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Server className="w-4 h-4 text-[#00D9FF]" />
            <p className="text-xs text-[#94A3B8] uppercase tracking-wider font-medium">
              Primary DNS
            </p>
          </div>
          <div className="flex items-center justify-between bg-[#0A1018]/50 backdrop-blur-lg border border-[#1B3045]/60 rounded-lg px-4 py-3">
            <span className="text-base font-mono text-[#F8FAFC]">
              {dnsSetupConfig.primaryDNS}
            </span>
            <CopyButton text={dnsSetupConfig.primaryDNS} />
          </div>
        </div>

        <div className="bg-[#0E1624]/50 backdrop-blur-xl border border-[#1B3045]/60 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Server className="w-4 h-4 text-[#3B82F6]" />
            <p className="text-xs text-[#94A3B8] uppercase tracking-wider font-medium">
              Secondary DNS
            </p>
          </div>
          <div className="flex items-center justify-between bg-[#0A1018]/50 backdrop-blur-lg border border-[#1B3045]/60 rounded-lg px-4 py-3">
            <span className="text-base font-mono text-[#F8FAFC]">
              {dnsSetupConfig.secondaryDNS}
            </span>
            <CopyButton text={dnsSetupConfig.secondaryDNS} />
          </div>
        </div>
      </motion.div>

      {/* Platform Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-[#0E1624]/50 backdrop-blur-xl border border-[#1B3045]/60 rounded-xl overflow-hidden"
      >
        <div className="flex border-b border-[#1B3045] overflow-x-auto">
          {dnsSetupConfig.platforms.map((p) => {
            const Icon = iconMap[p.icon] || Monitor;
            return (
              <button
                key={p.id}
                onClick={() => setActivePlatform(p.id)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors duration-200 whitespace-nowrap border-b-2 ${
                  activePlatform === p.id
                    ? 'text-[#00D9FF] border-[#00D9FF] bg-[#00D9FF]/[0.03]'
                    : 'text-[#94A3B8] border-transparent hover:text-[#F8FAFC] hover:bg-[#142236]/30'
                }`}
              >
                <Icon className="w-4 h-4" />
                {p.name}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <PlatformIcon className="w-5 h-5 text-[#00D9FF]" />
            <h4 className="text-base font-semibold text-[#F8FAFC]">
              Setup on {platform?.name}
            </h4>
          </div>

          <ol className="space-y-3">
            {platform?.steps.map((step, idx) => (
              <motion.li
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.05 }}
                className="flex gap-3 text-sm"
              >
                <span className="flex-shrink-0 w-6 h-6 rounded-md bg-[#00D9FF]/10 border border-[#00D9FF]/20 flex items-center justify-center text-xs font-medium text-[#00D9FF]">
                  {idx + 1}
                </span>
                <span className="text-[#94A3B8] pt-0.5 leading-relaxed">{step}</span>
              </motion.li>
            ))}
          </ol>
        </div>
      </motion.div>

      {/* Test Connection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="bg-[#0E1624]/50 backdrop-blur-xl border border-[#1B3045]/60 rounded-xl p-6"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h4 className="text-base font-semibold text-[#F8FAFC]">Connection Test</h4>
            <p className="text-sm text-[#94A3B8] mt-0.5">Verify your DNS configuration</p>
          </div>
          <button
            onClick={handleTestConnection}
            disabled={testing}
            className="px-5 py-2.5 bg-[#00D9FF] hover:bg-[#00B5D4] disabled:opacity-50 text-[#070B14] text-sm font-semibold rounded-lg transition-colors duration-200 flex items-center gap-2"
          >
            {testing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Testing...
              </>
            ) : (
              'Test DNS Connection'
            )}
          </button>
        </div>

        {connectionResults && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            {connectionResults.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`flex items-center gap-3 p-3 rounded-lg ${
                  item.status
                    ? 'bg-[#22C55E]/5 border border-[#22C55E]/10'
                    : 'bg-[#EF4444]/5 border border-[#EF4444]/10'
                }`}
              >
                <CheckCircle
                  className={`w-4 h-4 ${
                    item.status ? 'text-[#22C55E]' : 'text-[#EF4444]'
                  }`}
                />
                <span className="text-sm text-[#F8FAFC]">{item.label}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
