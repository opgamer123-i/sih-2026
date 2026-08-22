'use client';

import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react';

const statusConfig = {
  operational: {
    icon: CheckCircle,
    color: 'text-[#22C55E]',
    dot: 'bg-[#22C55E]',
    bg: 'bg-[#22C55E]/5',
    border: 'border-[#22C55E]/10',
  },
  degraded: {
    icon: AlertCircle,
    color: 'text-[#F59E0B]',
    dot: 'bg-[#F59E0B]',
    bg: 'bg-[#F59E0B]/5',
    border: 'border-[#F59E0B]/10',
  },
  down: {
    icon: XCircle,
    color: 'text-[#EF4444]',
    dot: 'bg-[#EF4444]',
    bg: 'bg-[#EF4444]/5',
    border: 'border-[#EF4444]/10',
  },
};

export default function SecurityStatus({ statusItems }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl p-6"
    >
      <h3 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-4">
        System Status
      </h3>
      <div className="space-y-3">
        {statusItems.map((item, idx) => {
          const config = statusConfig[item.status] || statusConfig.operational;
          const Icon = config.icon;

          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: idx * 0.08 }}
              className={`flex items-center justify-between p-3 rounded-lg ${config.bg} border ${config.border}`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className={`w-2 h-2 rounded-full ${config.dot}`} />
                  {item.status === 'operational' && (
                    <div className={`absolute inset-0 w-2 h-2 rounded-full ${config.dot} animate-ping opacity-50`} />
                  )}
                </div>
                <span className="text-sm font-medium text-[#F8FAFC]">{item.label}</span>
              </div>
              <span className={`text-xs font-medium ${config.color}`}>{item.detail}</span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
