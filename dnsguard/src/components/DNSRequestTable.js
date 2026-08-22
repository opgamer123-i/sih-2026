'use client';

import { motion } from 'framer-motion';
import ThreatBadge from './ThreatBadge';

function StatusBadge({ status }) {
  const config = {
    ALLOWED: 'status-allowed',
    BLOCKED: 'status-blocked',
    SUSPICIOUS: 'status-suspicious',
  };

  return (
    <span className={`status-badge ${config[status] || config.ALLOWED}`}>
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'ALLOWED'
            ? 'bg-[#22C55E]'
            : status === 'BLOCKED'
            ? 'bg-[#EF4444]'
            : status === 'SUSPICIOUS'
            ? 'bg-[#F97316]'
            : 'bg-[#F59E0B]'
        }`}
      />
      {status}
    </span>
  );
}

function RiskScoreBar({ score }) {
  const getColor = (s) => {
    if (s <= 25) return 'bg-[#22C55E]';
    if (s <= 50) return 'bg-[#00D9FF]';
    if (s <= 75) return 'bg-[#F59E0B]';
    return 'bg-[#EF4444]';
  };

  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 rounded-full bg-[#1B3045] overflow-hidden">
        <div
          className={`h-full rounded-full ${getColor(score)} transition-all duration-500`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={`text-xs font-mono ${score > 50 ? 'text-[#EF4444]' : 'text-[#94A3B8]'}`}>
        {score}
      </span>
    </div>
  );
}

export default function DNSRequestTable({ requests }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-[#1B3045]">
        <h3 className="text-base font-semibold text-[#F8FAFC]">Recent DNS Requests</h3>
        <p className="text-sm text-[#94A3B8] mt-0.5">Latest domain resolution activity</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-[#1B3045]">
              <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">
                Time
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">
                Domain
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">
                Client
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">
                Risk Score
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">
                Threat Type
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req, idx) => (
              <tr
                key={req.id}
                className={`border-b border-[#1B3045]/50 transition-colors duration-200 hover:bg-[#142236]/50 ${
                  req.status === 'BLOCKED' ? 'bg-[#EF4444]/[0.02]' : ''
                }`}
              >
                <td className="px-6 py-3.5">
                  <span className="text-sm font-mono text-[#94A3B8]">{req.time}</span>
                </td>
                <td className="px-6 py-3.5">
                  <span
                    className={`text-sm font-medium ${
                      req.status === 'BLOCKED'
                        ? 'text-[#EF4444]/80'
                        : req.status === 'SUSPICIOUS'
                        ? 'text-[#F97316]/80'
                        : 'text-[#F8FAFC]'
                    }`}
                  >
                    {req.domain}
                  </span>
                </td>
                <td className="px-6 py-3.5">
                  <span className="text-sm font-mono text-[#94A3B8]">{req.client}</span>
                </td>
                <td className="px-6 py-3.5">
                  <RiskScoreBar score={req.riskScore} />
                </td>
                <td className="px-6 py-3.5">
                  <ThreatBadge type={req.threatType} size="sm" />
                </td>
                <td className="px-6 py-3.5">
                  <StatusBadge status={req.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
