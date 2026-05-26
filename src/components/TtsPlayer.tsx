import React, { useEffect, useRef, useState } from 'react';

export function TtsPlayer({ src, onStart, onEnd }: { src?: string, text?: string, voice?: string, onStart?: () => void, onEnd?: () => void }) {
  const [audioUrl, setAudioUrl] = useState<string | null>(src || null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (src) {
        setAudioUrl(src);
        return;
    }
    // ... rest of fetch logic ...
    async function fetchAudio() {
        if (!text) return;
        const response = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, voiceName: voice || 'Zephyr' })
        });
        const data = await response.json();
        if (data.audio) {
            setAudioUrl(`data:audio/mp3;base64,${data.audio}`);
        }
    }
    fetchAudio();
  }, [text, src]);

  useEffect(() => {
    if (audioUrl && audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play();
        if (onStart) onStart();
    }
  }, [audioUrl]);

  return (
    <audio 
        ref={audioRef} 
        onEnded={() => { if (onEnd) onEnd(); }}
    />
  );
}
