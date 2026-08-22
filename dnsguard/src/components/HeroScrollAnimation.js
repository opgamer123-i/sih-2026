'use client';

import { useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 240;
const FRAME_PATH = '/hero-frames/ezgif-frame-';

function getFrameSrc(index) {
  const num = Math.min(Math.max(Math.round(index), 1), TOTAL_FRAMES);
  return `${FRAME_PATH}${num.toString().padStart(3, '0')}.jpg`;
}

export default function HeroScrollAnimation() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const imagesRef = useRef([]);
  const frameIndexRef = useRef({ value: 1 });

  const renderFrame = useCallback((index) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = imagesRef.current[index];
    if (!img || !img.complete) return;

    // Clear and draw
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate cover fit
    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.naturalWidth / img.naturalHeight;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (imgRatio > canvasRatio) {
      // Image wider — fit height, crop sides
      drawHeight = canvas.height;
      drawWidth = drawHeight * imgRatio;
      offsetX = (canvas.width - drawWidth) / 2;
      offsetY = 0;
    } else {
      // Image taller — fit width, crop top/bottom
      drawWidth = canvas.width;
      drawHeight = drawWidth / imgRatio;
      offsetX = 0;
      offsetY = (canvas.height - drawHeight) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas to full viewport size
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      renderFrame(Math.round(frameIndexRef.current.value) - 1);
    };
    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);

    // Preload all images
    const images = [];
    let loadedCount = 0;

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFrameSrc(i);
      img.onload = () => {
        loadedCount++;
        // Render first frame once it's loaded
        if (i === 1) {
          renderFrame(0);
        }
      };
      images.push(img);
    }
    imagesRef.current = images;

    // GSAP ScrollTrigger animation
    const tl = gsap.to(frameIndexRef.current, {
      value: TOTAL_FRAMES,
      ease: 'none',
      snap: { value: 1 },
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        pin: canvas.parentElement,
        pinSpacing: false,
      },
      onUpdate: () => {
        const idx = Math.round(frameIndexRef.current.value) - 1;
        renderFrame(Math.max(0, Math.min(idx, TOTAL_FRAMES - 1)));
      },
    });

    return () => {
      window.removeEventListener('resize', setCanvasSize);
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [renderFrame]);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full">
      <div className="sticky top-0 w-full h-screen">
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ display: 'block' }}
        />
        {/* Gradient fade at the bottom for smooth transition to next section */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#070B14] to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
