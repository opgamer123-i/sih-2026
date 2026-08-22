'use client';

import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-[#142236] border border-[#1B3045] rounded-lg px-4 py-3 shadow-xl">
      <p className="text-xs text-[#94A3B8] mb-2 font-medium">{label}</p>
      {payload.map((item, idx) => (
        <div key={idx} className="flex items-center gap-2 text-sm">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-[#94A3B8] capitalize">{item.dataKey}:</span>
          <span className="text-[#F8FAFC] font-medium">
            {item.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ActivityChart({ data, title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl p-6"
    >
      <div className="mb-6">
        <h3 className="text-base font-semibold text-[#F8FAFC]">
          {title || 'DNS Requests — Last 24 Hours'}
        </h3>
        {subtitle && (
          <p className="text-sm text-[#94A3B8] mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="h-[300px] sm:h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00D9FF" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#00D9FF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="allowedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22C55E" stopOpacity={0.1} />
                <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="blockedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EF4444" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1B3045"
              vertical={false}
            />
            <XAxis
              dataKey="hour"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              interval="preserveStartEnd"
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: 16 }}
              iconType="circle"
              iconSize={8}
              formatter={(value) => (
                <span className="text-xs text-[#94A3B8] capitalize ml-1">{value}</span>
              )}
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#00D9FF"
              strokeWidth={2}
              fill="url(#totalGrad)"
              dot={false}
              activeDot={{ r: 4, stroke: '#00D9FF', strokeWidth: 2, fill: '#0E1624' }}
            />
            <Area
              type="monotone"
              dataKey="allowed"
              stroke="#22C55E"
              strokeWidth={1.5}
              fill="url(#allowedGrad)"
              dot={false}
              activeDot={{ r: 3, stroke: '#22C55E', strokeWidth: 2, fill: '#0E1624' }}
            />
            <Area
              type="monotone"
              dataKey="blocked"
              stroke="#EF4444"
              strokeWidth={1.5}
              fill="url(#blockedGrad)"
              dot={false}
              activeDot={{ r: 3, stroke: '#EF4444', strokeWidth: 2, fill: '#0E1624' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
