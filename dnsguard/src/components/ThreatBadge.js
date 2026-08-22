'use client';

export default function ThreatBadge({ type, size = 'sm' }) {
  const colorMap = {
    Phishing: {
      bg: 'bg-[#EF4444]/10',
      text: 'text-[#EF4444]',
      border: 'border-[#EF4444]/20',
    },
    Malware: {
      bg: 'bg-[#F97316]/10',
      text: 'text-[#F97316]',
      border: 'border-[#F97316]/20',
    },
    Scam: {
      bg: 'bg-[#F59E0B]/10',
      text: 'text-[#F59E0B]',
      border: 'border-[#F59E0B]/20',
    },
    Botnet: {
      bg: 'bg-[#3B82F6]/10',
      text: 'text-[#3B82F6]',
      border: 'border-[#3B82F6]/20',
    },
    Suspicious: {
      bg: 'bg-[#F97316]/10',
      text: 'text-[#F97316]',
      border: 'border-[#F97316]/20',
    },
    None: {
      bg: 'bg-[#94A3B8]/10',
      text: 'text-[#94A3B8]',
      border: 'border-[#94A3B8]/20',
    },
  };

  const colors = colorMap[type] || colorMap.None;
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md font-medium ${sizeClasses} ${colors.bg} ${colors.text} border ${colors.border}`}
    >
      {type}
    </span>
  );
}
