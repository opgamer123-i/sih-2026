'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  Globe,
  ShieldOff,
  AlertTriangle,
  Bug,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';

const iconMap = {
  Globe,
  ShieldOff,
  AlertTriangle,
  Bug,
};

const colorMap = {
  cyan: {
    bg: 'bg-[#00D9FF]/10',
    border: 'border-[#00D9FF]/20',
    text: 'text-[#00D9FF]',
    icon: 'text-[#00D9FF]',
  },
  danger: {
    bg: 'bg-[#EF4444]/10',
    border: 'border-[#EF4444]/20',
    text: 'text-[#EF4444]',
    icon: 'text-[#EF4444]',
  },
  warning: {
    bg: 'bg-[#F59E0B]/10',
    border: 'border-[#F59E0B]/20',
    text: 'text-[#F59E0B]',
    icon: 'text-[#F59E0B]',
  },
  violet: {
    bg: 'bg-[#3B82F6]/10',
    border: 'border-[#3B82F6]/20',
    text: 'text-[#3B82F6]',
    icon: 'text-[#3B82F6]',
  },
};

function AnimatedCounter({ target, duration = 1.5 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  useEffect(() => {
    if (!isInView) return;
    let startTime;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }, [isInView, target, duration]);

  return <span ref={ref}>{count.toLocaleString()}</span>;
}

export default function StatCard({ stat, index }) {
  const IconComponent = iconMap[stat.icon] || Globe;
  const colors = colorMap[stat.color] || colorMap.cyan;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl p-5 hover:border-[#1B3045]/60 hover:bg-[#142236]/35 transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-lg ${colors.bg} border ${colors.border}`}>
          <IconComponent className={`w-5 h-5 ${colors.icon}`} />
        </div>
        <div
          className={`flex items-center gap-1 text-xs font-medium ${
            stat.trend === 'up' ? 'text-[#22C55E]' : 'text-[#EF4444]'
          }`}
        >
          {stat.trend === 'up' ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5" />
          )}
          {stat.change}%
        </div>
      </div>
      <div className="text-2xl font-semibold text-[#F8FAFC] mb-1 tracking-tight">
        <AnimatedCounter target={stat.value} />
      </div>
      <p className="text-sm text-[#94A3B8]">{stat.label}</p>
    </motion.div>
  );
}
