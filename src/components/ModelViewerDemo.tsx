import React, { useState, useEffect, useRef } from 'react';
import { Cuboid as Cube } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  src: string;
  iosSrc?: string;
  onCharacterClick?: () => void;
}

export function ModelViewerDemo({ src, iosSrc, onCharacterClick }: Props) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const viewerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setIsLoaded(false);
  }, [src]);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;
    
    const handleLoad = () => setIsLoaded(true);
    el.addEventListener('load', handleLoad);
    
    const handleClick = () => {
      if (onCharacterClick) onCharacterClick();
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 500);
    };
    el.addEventListener('click', handleClick);
    
    // Some models might already have loaded or might fail, fallback:
    const timer = setTimeout(() => setIsLoaded(true), 1500); 

    return () => {
      el.removeEventListener('load', handleLoad);
      el.removeEventListener('click', handleClick);
      clearTimeout(timer);
    };
  }, [src, onCharacterClick]);

  return (
    <div className={`relative w-full h-full min-h-[300px] flex items-center justify-center group overflow-hidden rounded-[24px] transition-all duration-300 ${isAnimating ? 'scale-105' : 'scale-100'}`}>
      {React.createElement('model-viewer', {
        ref: viewerRef,
        src: `/api/proxy-model?url=${encodeURIComponent(src)}`,
        ...(iosSrc ? { 'ios-src': `/api/proxy-model?url=${encodeURIComponent(iosSrc)}` } : {}),
        alt: "Modelo 3D Interativo",
        'shadow-intensity': "1",
        'camera-controls': true,
        'auto-rotate': true,
        autoplay: true,
        ar: true,
        'ar-scale': "auto",
        'ar-modes': "webxr scene-viewer quick-look",
        'camera-orbit': "0deg 75deg 105%",
        'camera-target': "0m 0m 0m",
        className: "w-full h-full absolute inset-0 outline-none"
      }, 
        <button 
          slot="ar-button" 
          className="absolute bottom-[20px] left-1/2 -translate-x-1/2 z-[100] bg-amber-500/95 backdrop-blur text-[#02110c] font-bold px-6 py-3 rounded-full shadow-[0_10px_30px_rgba(251,191,36,0.4)] flex items-center gap-2 border border-amber-300 active:scale-95 md:hover:scale-105 transition-transform"
        >
          <Cube className="w-5 h-5 shrink-0 text-[#02110c]" />
          Ver na minha sala (AR)
        </button>
      )}

      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-transparent backdrop-blur-sm z-10 pointer-events-none">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          >
            <Cube className="w-10 h-10 text-amber-500/80 drop-shadow-[0_0_10px_rgba(251,191,36,0.6)]" />
          </motion.div>
        </div>
      )}

      <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-xs text-white flex items-center gap-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-20">
        <span className="w-5 h-5 flex items-center justify-center border border-white/50 rounded-md text-[10px] bg-white/10">👆</span>
        Dica: Arraste para girar
      </div>
    </div>
  );
}

