import { useState, useEffect } from 'react';
import { PlayCircle, Loader2, Sparkles, HelpCircle, X } from 'lucide-react';
import { ModelViewerDemo } from './ModelViewerDemo';
import { ttsPlayer } from '../lib/audioPlayback';
import { ambientEngine } from '../lib/ambientEngine';
import { motion, AnimatePresence } from 'motion/react';

const CharacterFact = ({ fact, onClose }: { fact: { topic: string, content: string }, onClose: () => void }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.9 }} 
    animate={{ opacity: 1, scale: 1 }} 
    exit={{ opacity: 0, scale: 0.9 }}
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-6"
  >
    <div className="bg-[#0c2e24] border-2 border-amber-500 rounded-3xl p-8 max-w-sm text-center relative shadow-[0_0_30px_rgba(251,191,36,0.3)]">
      <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white"><X /></button>
      <HelpCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
      <h3 className="text-2xl font-serif font-bold text-white mb-2">{fact.topic}</h3>
      <p className="text-emerald-100 text-lg leading-relaxed">{fact.content}</p>
    </div>
  </motion.div>
);

const MagicParticles = () => (
  <div className="absolute inset-0 pointer-events-none z-10">
    {[...Array(20)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-2 h-2 bg-amber-300 rounded-full blur-[1px]"
        initial={{ top: '50%', left: '50%', opacity: 1 }}
        animate={{ 
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          opacity: [1, 0],
          scale: [0, 1.5, 0]
        }}
        transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, ease: "linear" }}
      />
    ))}
  </div>
);

export function ArViewer({ storyId, pageNumber }: { storyId: string, pageNumber: number }) {
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [showFact, setShowFact] = useState(false);
  const [choices, setChoices] = useState<any[]>([]);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    fetch(`/api/stories/${storyId}/pages`)
      .then(res => res.json())
      .then(async pages => {
        const found = pages.find((p: any) => p.page_number === pageNumber);
        setPage(found);
        setLoading(false);
        if (found) {
          prepareAudio(found.text_content.replace(/{name}/g, 'Leitor'), found.voice_name || 'Zephyr');
          ambientEngine.setTheme(found.ambient_theme || 'none');
          
          // Fetch choices
          const res = await fetch(`/api/pages/${found.id}/choices`);
          if (res.ok) setChoices(await res.json());
        }
      })
      .catch(e => {
        console.error("Error loading page:", e);
        setLoading(false);
      });
      
    return () => {
      ambientEngine.stop();
    };
  }, [storyId, pageNumber]);

  const prepareAudio = async (text: string, voiceName: string) => {
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voiceName })
      });
      if (response.ok) {
        const { audio } = await response.json();
        setAudioBase64(audio);
      }
    } catch(e) {
       console.error("Error preparing audio:", e);
    }
  };

  const navigateTo = (nextPageId: string) => {
    setIsExiting(true);
    setTimeout(() => {
        window.location.href = `/ar/${storyId}/page/${nextPageId}`;
    }, 500);
  };

  if (loading) {
    return <div className="min-h-screen bg-black flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-amber-500" /></div>;
  }

  if (!page) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-white">Cena não encontrada.</div>;
  }

  return (
    <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: isExiting ? 0 : 1 }}
        transition={{ duration: 0.5 }}
        className="fixed inset-0 bg-black flex flex-col"
    >
      <MagicParticles />
      <div className="flex-1 relative">
         <ModelViewerDemo src={page.model_src} iosSrc={page.ios_src} onCharacterClick={() => {
            // Trigger a random reaction when clicking the character
            ttsPlayer.init();
            const reactions = ["Olá!", "Que dia lindo!", "Você me tocou!", "Ei, cuidado!"];
            const randomReaction = reactions[Math.floor(Math.random() * reactions.length)];
            const u = new SpeechSynthesisUtterance(randomReaction);
            u.lang = 'pt-BR';
            window.speechSynthesis.speak(u);
         }} />
                  <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 to-transparent flex flex-col items-center pointer-events-none z-50">
            {playing ? (
               <div className="flex items-center gap-2 text-emerald-400 animate-pulse font-bold text-lg pointer-events-auto">
                  Lendo a História...
               </div>
            ) : (
               <div className="flex flex-col gap-3 w-full max-w-sm pointer-events-auto">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => {
                        setPlaying(true);
                        ttsPlayer.init();
                        if (audioBase64) {
                        ttsPlayer.playBase64Pcm(audioBase64).then(() => setPlaying(false)).catch(() => setPlaying(false));
                        } else {
                            const u = new SpeechSynthesisUtterance(page.text_content.replace(/{name}/g, 'Leitor'));
                            u.lang = 'pt-BR';
                            u.onend = () => setPlaying(false);
                            window.speechSynthesis.speak(u);
                        }
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-600 rounded-full font-bold text-lg text-white shadow-lg active:scale-95 transition-transform"
                    >
                    <PlayCircle className="w-6 h-6" />
                    Ouvir
                  </button>
                  <button
                    onClick={() => setShowFact(true)}
                    className="flex items-center justify-center gap-2 px-6 py-4 bg-white/20 backdrop-blur rounded-full font-bold text-lg text-white shadow-lg active:scale-95 transition-transform"
                    >
                    <Sparkles className="w-6 h-6 text-amber-300" />
                  </button>
                </div>
                
                {choices.map(c => (
                    <button key={c.id} onClick={() => navigateTo(c.next_page_id)} className="w-full text-center px-6 py-3 bg-emerald-700/80 hover:bg-emerald-600 rounded-full font-bold text-white shadow-lg transition-transform">
                        {c.label}
                    </button>
                ))}
               </div>
            )}
            
            <p className="text-white/80 text-[11px] mt-4 text-center pointer-events-auto bg-black/40 px-3 py-1 rounded-full backdrop-blur">
               Dica: Toque no botão "Ver na minha sala" para projetar em AR!
            </p>
         </div>
      </div>
      <AnimatePresence>
        {showFact && <CharacterFact onClose={() => setShowFact(false)} fact={{ topic: "Curiosidade!", content: "Você sabia que este personagem vive em uma floresta mágica feita inteiramente de cristais?" }} />}
      </AnimatePresence>
    </motion.div>
  );
}
