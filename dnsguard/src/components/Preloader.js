'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader() {
  const [loading, setLoading] = useState(true);

  // Fallback timer: in case the video fails to load or play, auto-fade out after 4 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 4500);
    return () => clearTimeout(timer);
  }, []);

  const handleVideoEnded = () => {
    setLoading(false);
  };

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeInOut' } }}
          className="fixed inset-0 z-[9999] bg-[#070B14] flex items-center justify-center pointer-events-none select-none"
        >
          <div className="relative w-full max-w-lg aspect-video flex items-center justify-center p-6">
            <video
              src="/preloader.mp4"
              autoPlay
              muted
              playsInline
              onEnded={handleVideoEnded}
              className="w-full h-full object-contain"
              style={{ pointerEvents: 'none' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
