'use client';

import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0];
  return (
    <div className="bg-[#142236] border border-[#1B3045] rounded-lg px-3 py-2 shadow-xl">
      <div className="flex items-center gap-2 text-sm">
        <div
          className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: data.payload.fill }}
        />
        <span className="text-[#94A3B8]">{data.name}:</span>
        <span className="text-[#F8FAFC] font-medium">{data.value}</span>
      </div>
    </div>
  );
}

export default function ThreatChart({ data, title }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl p-6"
    >
      <h3 className="text-base font-semibold text-[#F8FAFC] mb-6">
        {title || 'Threat Distribution'}
      </h3>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="w-[180px] h-[180px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-[#F8FAFC]">{total}</span>
            <span className="text-[10px] text-[#94A3B8] uppercase tracking-wider">Total</span>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 w-full">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: item.fill }}
                />
                <span className="text-sm text-[#94A3B8]">{item.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-[#F8FAFC]">{item.value}</span>
                <span className="text-xs text-[#94A3B8]">
                  {((item.value / total) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
