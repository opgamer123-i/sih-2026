'use client';

export default function RiskScore({ score, size = 'md' }) {
  const getColor = (s) => {
    if (s <= 25) return { color: '#22C55E', label: 'Safe' };
    if (s <= 50) return { color: '#00D9FF', label: 'Low Risk' };
    if (s <= 75) return { color: '#F97316', label: 'Suspicious' };
    return { color: '#EF4444', label: 'Dangerous' };
  };

  const { color, label } = getColor(score);
  const sizeConfig = {
    sm: { outer: 60, stroke: 4, fontSize: 14, labelSize: 8 },
    md: { outer: 100, stroke: 6, fontSize: 24, labelSize: 11 },
    lg: { outer: 140, stroke: 8, fontSize: 32, labelSize: 13 },
  };

  const cfg = sizeConfig[size] || sizeConfig.md;
  const radius = (cfg.outer - cfg.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: cfg.outer, height: cfg.outer }}>
        <svg
          width={cfg.outer}
          height={cfg.outer}
          className="transform -rotate-90"
        >
          <circle
            cx={cfg.outer / 2}
            cy={cfg.outer / 2}
            r={radius}
            fill="none"
            stroke="#1B3045"
            strokeWidth={cfg.stroke}
          />
          <circle
            cx={cfg.outer / 2}
            cy={cfg.outer / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={cfg.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-bold text-[#F8FAFC]"
            style={{ fontSize: cfg.fontSize }}
          >
            {score}
          </span>
        </div>
      </div>
      <span
        className="font-medium"
        style={{ fontSize: cfg.labelSize, color }}
      >
        {label}
      </span>
    </div>
  );
}
