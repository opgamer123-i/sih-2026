'use client';

import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#142236] border border-[#1B3045] rounded-lg px-4 py-3 shadow-xl">
      <p className="text-xs text-[#94A3B8] mb-2 font-medium">{label}</p>
      {payload.map((item, idx) => (
        <div key={idx} className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
          <span className="text-[#94A3B8] capitalize">{item.dataKey}:</span>
          <span className="text-[#F8FAFC] font-medium">{item.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#142236] border border-[#1B3045] rounded-lg px-3 py-2 shadow-xl">
      <div className="flex items-center gap-2 text-sm">
        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: payload[0].payload.fill }} />
        <span className="text-[#94A3B8]">{payload[0].name}:</span>
        <span className="text-[#F8FAFC] font-medium">{payload[0].value}</span>
      </div>
    </div>
  );
}

export function OverviewChart({ data }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl p-6"
    >
      <h3 className="text-base font-semibold text-[#F8FAFC] mb-1">DNS Requests Over Time</h3>
      <p className="text-sm text-[#94A3B8] mb-6">30-day request volume trend</p>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="analyticsTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00D9FF" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#00D9FF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="analyticsBlocked" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EF4444" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1B3045" vertical={false} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} interval={4} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
            <Tooltip content={<ChartTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: 16 }}
              iconType="circle"
              iconSize={8}
              formatter={(value) => <span className="text-xs text-[#94A3B8] capitalize ml-1">{value}</span>}
            />
            <Area type="monotone" dataKey="total" stroke="#00D9FF" strokeWidth={2} fill="url(#analyticsTotal)" dot={false} />
            <Area type="monotone" dataKey="blocked" stroke="#EF4444" strokeWidth={1.5} fill="url(#analyticsBlocked)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export function ThreatTrendsChart({ data }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl p-6"
    >
      <h3 className="text-base font-semibold text-[#F8FAFC] mb-1">Daily Threat Trends</h3>
      <p className="text-sm text-[#94A3B8] mb-6">Threat detections by category</p>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1B3045" vertical={false} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} interval={2} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
            <Tooltip content={<ChartTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: 16 }}
              iconType="circle"
              iconSize={8}
              formatter={(value) => <span className="text-xs text-[#94A3B8] capitalize ml-1">{value}</span>}
            />
            <Bar dataKey="phishing" fill="#EF4444" radius={[2, 2, 0, 0]} barSize={8} />
            <Bar dataKey="malware" fill="#F97316" radius={[2, 2, 0, 0]} barSize={8} />
            <Bar dataKey="scam" fill="#F59E0B" radius={[2, 2, 0, 0]} barSize={8} />
            <Bar dataKey="botnet" fill="#3B82F6" radius={[2, 2, 0, 0]} barSize={8} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export function AIDetectionsChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl p-6"
    >
      <h3 className="text-base font-semibold text-[#F8FAFC] mb-1">AI/ML Detections</h3>
      <p className="text-sm text-[#94A3B8] mb-6">Detection accuracy breakdown</p>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="w-[160px] h-[160px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={72}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-[#F8FAFC]">{total}%</span>
          </div>
        </div>
        <div className="flex-1 space-y-3 w-full">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.fill }} />
                <span className="text-sm text-[#94A3B8]">{item.name}</span>
              </div>
              <span className="text-sm font-medium text-[#F8FAFC]">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function TopTargetedTable({ data }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-[#1B3045]">
        <h3 className="text-base font-semibold text-[#F8FAFC]">Top Targeted Domains</h3>
        <p className="text-sm text-[#94A3B8] mt-0.5">Most frequently attacked domain patterns</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#1B3045]">
              <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Domain Pattern</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Attempts</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Category</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, idx) => (
              <tr key={idx} className="border-b border-[#1B3045]/50 hover:bg-[#142236]/50 transition-colors">
                <td className="px-6 py-3 text-sm font-mono text-[#F8FAFC]">{item.domain}</td>
                <td className="px-6 py-3 text-sm font-medium text-[#F8FAFC]">{item.attempts.toLocaleString()}</td>
                <td className="px-6 py-3">
                  <span className="text-xs px-2 py-0.5 rounded-md bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20">
                    {item.category}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
