import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ttsPlayer } from '../lib/audioPlayback';
import { Eye, EyeOff } from 'lucide-react';

interface Props {
  text: string;
  isFullText?: boolean;
  isFallback: boolean; // if we are using speechSynthesis instead of ttsPlayer
  fallbackProgress: number; // 0 to 1
}

export function ReadAlongText({ text, isFullText, isFallback, fallbackProgress }: Props) {
  const [progress, setProgress] = useState(0);
  const words = text.split(/\s+/);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isFallback) {
      setProgress(fallbackProgress);
    } else {
      let animFrame: number;
      const loop = () => {
        setProgress(ttsPlayer.getProgress());
        animFrame = requestAnimationFrame(loop);
      };
      loop();
      return () => cancelAnimationFrame(animFrame);
    }
  }, [isFallback, fallbackProgress]);

  // text.length is our distance metric
  let currentLength = 0;
  const wordLengths = words.map(w => {
    const start = currentLength;
    currentLength += w.length + 1; // +1 for space (or approximate)
    return { word: w, start, end: currentLength };
  });

  const totalLength = Math.max(1, currentLength);
  
  // which word is currently highlighted?
  const targetCharCount = progress * totalLength;
  const activeWordIndex = wordLengths.findIndex(w => targetCharCount >= w.start && targetCharCount <= w.end);
  const activeIndex = activeWordIndex === -1 ? (progress > 0.9 ? words.length - 1 : 0) : activeWordIndex;

  // Auto-scroll
  useEffect(() => {
    if (containerRef.current) {
      const activeEl = containerRef.current.querySelector('[data-active="true"]') as HTMLElement;
      if (activeEl) {
        // Calculate the ideal scrollTop to center the element
        const container = containerRef.current;
        const scrollTarget = activeEl.offsetTop - (container.clientHeight / 2) + (activeEl.clientHeight / 2);
        container.scrollTo({ top: scrollTarget, behavior: 'smooth' });
      }
    }
  }, [activeIndex]);

  return (
    <div className="relative z-10 mx-3 mb-4 md:mx-6 md:mb-6 flex flex-col items-end gap-2">
      <motion.div 
        ref={containerRef}
        className={`w-full p-4 md:p-5 rounded-2xl ${isFullText ? 'h-[300px] overflow-y-auto' : 'h-[4.5rem] overflow-y-hidden'} transition-all duration-300`}
      >
        <p className="text-lg md:text-xl text-emerald-50 font-serif leading-relaxed drop-shadow-md">
          {words.map((w, i) => (
            <span 
              key={i} 
              data-active={i === activeIndex}
              className={`inline-block mr-1 transition-colors duration-200 px-1 rounded-md ${i === activeIndex && progress > 0 ? 'bg-amber-500/30 text-amber-100 font-bold' : ''}`}
            >
              {w}
            </span>
          ))}
        </p>
      </motion.div>
    </div>
  );
}
