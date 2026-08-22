'use client';

import { motion } from 'framer-motion';

export default function SectionHeader({ title, subtitle, id, align = 'left' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5 }}
      className={`mb-8 ${align === 'center' ? 'text-center' : ''}`}
      id={id}
    >
      <h2 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC] tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="text-sm sm:text-base text-[#94A3B8] mt-2 max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
