import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, RotateCcw, Volume2, VolumeX, Sparkles, BookOpen, Wind, QrCode, Smartphone, X, HelpCircle, Maximize2 } from 'lucide-react';
import type { Avatar } from '../types';
import { AvatarSelection } from './AvatarSelection';
import { ModelViewerDemo } from './ModelViewerDemo';
import { ReadAlongText } from './ReadAlongText';
import { ambientEngine } from '../lib/ambientEngine';
import { ttsPlayer } from '../lib/audioPlayback';
import { useAuth } from './AuthProvider';

const PageTurnParticles = ({ trigger }: { trigger: number }) => (
  <motion.div className="absolute inset-0 pointer-events-none z-50 overflow-hidden" key={trigger}>
    {[...Array(15)].map((_, i) => (
      <motion.div
        key={`${trigger}-${i}`}
        className="absolute w-2 h-2 bg-amber-400 rounded-full blur-[1px]"
        initial={{ top: '80%', left: '50%', opacity: 1, scale: 0 }}
        animate={{ 
          top: `${20 + Math.random() * 60}%`,
          left: `${10 + Math.random() * 80}%`,
          opacity: [0, 1, 0],
          scale: [0, 1.5, 0]
        }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      />
    ))}
  </motion.div>
);

interface StoryBookProps {
  onRestart: () => void;
}

export function StoryBook({ onRestart }: StoryBookProps) {
  const { user, loading } = useAuth();
  const [avatar, setAvatar] = useState<Avatar | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);
  const [ambientEnabled, setAmbientEnabled] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [storyPages, setStoryPages] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;

    const fetchStories = async () => {
      let headers = {};
      
      // We pass auth token if available, but for stories API, it might not be strictly needed. 
      // However, if the server checks for it, we should provide it.
      if (user) {
        const token = await user.getIdToken();
        headers = { 'Authorization': `Bearer ${token}` };
      }

      fetch('/api/stories', { headers })
        .then(r => r.json())
        .then(stories => {
          const publishedStory = stories.find((s: any) => s.published) || stories[0];
          
          if (!publishedStory) {
            setError("Nenhuma história encontrada.");
            return;
          }
          
          fetch(`/api/stories/${publishedStory.id}/pages`, { headers })
            .then(r => {
              if (!r.ok) {
                  if (r.status === 403) throw new Error("Acesso negado para esta história.");
                  throw new Error(`Não foi possível carregar as páginas (Status: ${r.status}).`);
              }
              return r.json();
            })
            .then(data => {
              const mapped = data.map((p: any) => ({
                image: p.image,
                text: (name: string) => p.text_content.replace(/{name}/g, name),
                voiceName: p.voice_name || 'Zephyr',
                modelSrc: p.model_src,
                iosSrc: p.ios_src,
                ambientTheme: p.ambient_theme,
                isFinale: !!p.is_finale,
                storyId: publishedStory.id,
                pageNumber: p.page_number,
                quiz: p.quiz,
                curiosity: p.curiosity
              }));
              setStoryPages(mapped);
              setError(null);
            })
            .catch(e => {
              console.error("Could not load pages", e);
              setError(e.message);
            });
        });
    };

    fetchStories();
  }, [user, loading]);

  useEffect(() => {
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => window.speechSynthesis.cancel();
  }, []);

  const [isFallback, setIsFallback] = useState(false);
  const [fallbackProgress, setFallbackProgress] = useState(0);
  const [showQrCode, setShowQrCode] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showCuriosity, setShowCuriosity] = useState(false);
  const [showFullText, setShowFullText] = useState(false);
  const [isTextVisible, setIsTextVisible] = useState(true);

  const playSequenceRef = useRef<number>(0);

  const playAudio = useCallback(async (text: string, voiceName: string = 'Zephyr') => {
    ttsPlayer.stop();
    window.speechSynthesis.cancel();
    
    setIsFallback(false);
    setFallbackProgress(0);

    if (!autoPlayAudio) return;

    playSequenceRef.current += 1;
    const currentSeq = playSequenceRef.current;

    const sections: { text: string; isAmbient: boolean }[] = [];
    const ambientMarker = '"Bem-vindo à nossa casa esmeralda!"';

    if (text.includes(ambientMarker)) {
      const parts = text.split(ambientMarker);
      if (parts[0].trim()) sections.push({ text: parts[0], isAmbient: false });
      sections.push({ text: ambientMarker, isAmbient: true });
      if (parts[1]?.trim()) sections.push({ text: parts[1], isAmbient: false });
    } else {
      sections.push({ text, isAmbient: false });
    }

    const totalLen = Math.max(1, text.length);
    let currentOffset = 0;

    for (const section of sections) {
      if (playSequenceRef.current !== currentSeq) return;

      const sectionRatio = section.text.length / totalLen;
      const startRatio = currentOffset / totalLen;

      if (section.isAmbient) {
        setIsFallback(true);
        setFallbackProgress(startRatio);
        
        ambientEngine.playRobotBeep();

        const utterance = new SpeechSynthesisUtterance(section.text);
        utterance.lang = 'pt-BR';
        utterance.pitch = 0.5;
        utterance.rate = 0.9;

        await new Promise<void>((resolve) => {
          utterance.onboundary = (e) => {
            if (playSequenceRef.current !== currentSeq) return;
            if (e.name === 'word' && section.text.length > 0) {
              setFallbackProgress(startRatio + (e.charIndex / section.text.length) * sectionRatio);
            }
          };
          utterance.onend = () => {
            if (playSequenceRef.current !== currentSeq) return;
            setFallbackProgress(startRatio + sectionRatio);
            resolve();
          };
          utterance.onerror = () => resolve();
          window.speechSynthesis.speak(utterance);
        });
        
        // Return to normal mode for the next sections if any
        setIsFallback(false);
        ttsPlayer.forceProgress(startRatio + sectionRatio);
      } else {
        try {
          setIsFallback(false);
          ttsPlayer.setProgressScale(startRatio, sectionRatio);

          const response = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: section.text, voiceName })
          });

          if (playSequenceRef.current !== currentSeq) return;
          if (!response.ok) throw new Error('TTS Failed');

          const { audio } = await response.json();
          if (playSequenceRef.current !== currentSeq) return;

          if (audio) {
            await ttsPlayer.playBase64Pcm(audio);
          }
        } catch (error) {
          if (playSequenceRef.current !== currentSeq) return;
          console.error('TTS API ERROR - Fallback to SpeechSynthesis triggered:', error);
          alert('Erro na voz neural (GPT): ' + (error instanceof Error ? error.message : 'Desconhecido'));

          setIsFallback(true);
          const utterance = new SpeechSynthesisUtterance(section.text);
          utterance.lang = 'pt-BR';
          
          const ptVoices = voices.filter(v => v.lang.toLowerCase().includes('pt'));
          const getVoiceScore = (voice: SpeechSynthesisVoice) => {
            let score = 0;
            const name = voice.name.toLowerCase();
            if (name.includes('neural')) score += 10;
            if (name.includes('premium')) score += 10;
            if (name.includes('google')) score += 5;
            if (name.includes('natural')) score += 5;
            if (name.includes('microsoft')) score += 3;
            if (voice.localService === false) score += 2;
            return score;
          };

          const bestVoice = [...ptVoices].sort((a, b) => getVoiceScore(b) - getVoiceScore(a))[0];
          if (bestVoice) utterance.voice = bestVoice;
          utterance.rate = playbackSpeed;
          utterance.pitch = 1.0;
          
          await new Promise<void>((resolve) => {
            utterance.onboundary = (e) => {
              if (playSequenceRef.current !== currentSeq) return;
              if (e.name === 'word' && section.text.length > 0) {
                setFallbackProgress(startRatio + (e.charIndex / section.text.length) * sectionRatio);
              }
            };
            utterance.onend = () => {
              if (playSequenceRef.current !== currentSeq) return;
              setFallbackProgress(startRatio + sectionRatio);
              resolve();
            };
            utterance.onerror = () => resolve();
            window.speechSynthesis.speak(utterance);
          });
        }
      }
      currentOffset += section.text.length;
    }
  }, [voices, autoPlayAudio, playbackSpeed]);

  useEffect(() => {
    ttsPlayer.setSpeed(playbackSpeed);
  }, [playbackSpeed]);



  useEffect(() => {
    if (avatar && autoPlayAudio && storyPages[currentPage]) {
      playAudio(storyPages[currentPage].text(avatar.name), avatar.voice);
    } else {
      ttsPlayer.stop();
      window.speechSynthesis.cancel();
    }
  }, [currentPage, avatar, autoPlayAudio, storyPages]); // removed playAudio from dependencies to prevent re-triggering just from voice load

  useEffect(() => {
    if (avatar && ambientEnabled && storyPages[currentPage]) {
      ambientEngine.setTheme(storyPages[currentPage].ambientTheme);
    } else {
      ambientEngine.setTheme('none');
    }
  }, [currentPage, avatar, ambientEnabled, storyPages]);

  useEffect(() => {
    return () => {
      ambientEngine.stop();
      ttsPlayer.stop();
      window.speechSynthesis.cancel();
    };
  }, []);

  if (error) {
     return <div className="max-w-4xl mx-auto py-12 flex justify-center items-center h-screen"><p className="text-red-400 font-bold">{error}</p></div>;
  }

  if (storyPages.length === 0) {
    return <div className="max-w-4xl mx-auto py-12 flex justify-center items-center h-screen"><p className="text-white">Carregando livro...</p></div>;
  }

  if (!avatar) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <AvatarSelection onSelect={(av) => {
          ambientEngine.init();
          ttsPlayer.init();
          setAvatar(av);
        }} initialAvatar={avatar} />
      </div>
    );
  }

  const page = storyPages[currentPage];
  const pageText = page.text(avatar.name);

  const paginate = (newDirection: number) => {
    ambientEngine.resumeContext();
    const next = currentPage + newDirection;
    if (next >= 0 && next < storyPages.length) {
      setDirection(newDirection);
      setCurrentPage(next);
    }
  };

  const flipVariants = {
    enter: (direction: number) => ({
      rotateY: direction > 0 ? 120 : -120,
      scale: 0.9,
      opacity: 0,
      filter: 'brightness(0.3)',
      transformOrigin: '50% 50%',
      zIndex: 0
    }),
    center: {
      rotateY: 0,
      scale: 1,
      opacity: 1,
      filter: 'none',
      transformOrigin: '50% 50%',
      zIndex: 1
    },
    exit: (direction: number) => ({
      rotateY: direction < 0 ? 120 : -120, // Move towards the opposite direction
      scale: 0.9,
      opacity: 0,
      filter: 'brightness(0.3)',
      transformOrigin: '50% 50%',
      zIndex: 0
    })
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 py-8 flex flex-col min-h-[85vh] relative z-10 perspective-[2000px]">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8 bg-black/20 backdrop-blur-md p-4 rounded-full border border-white/10 max-w-lg mx-auto w-full shadow-lg">
        <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setAvatar(null)}>
          <img src={avatar.imageUrl} alt={avatar.name} className="w-10 h-10 rounded-full border-2 border-amber-400 bg-neutral-800" />
          <div className="flex flex-col">
            <span className="font-bold text-white text-lg">{avatar.name}</span>
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest group-hover:underline">Editar</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-neutral-800/80 rounded-full p-1 border border-white/10">
            <button 
              onClick={() => {
                const nextSpeed = playbackSpeed === 1.0 ? 1.2 : playbackSpeed === 1.2 ? 0.8 : 1.0;
                setPlaybackSpeed(nextSpeed);
              }}
              className="text-xs font-bold text-white/70 hover:text-white px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors w-12"
              title="Velocidade da Narração"
            >
              {playbackSpeed}x
            </button>
            <div className="w-px h-4 bg-white/20"></div>
            <button 
              onClick={() => {
                const nextState = !autoPlayAudio;
                setAutoPlayAudio(nextState);
                if (!nextState) {
                  ttsPlayer.stop();
                  window.speechSynthesis.cancel();
                } else {
                  playAudio(storyPages[currentPage].text(avatar.name), storyPages[currentPage].voiceName);
                }
              }} 
              className={`p-2 rounded-full transition-all ${autoPlayAudio ? 'text-amber-400 bg-amber-500/20' : 'text-white/50 hover:bg-white/10 hover:text-white'}`}
              title="Narração Automática"
            >
              {autoPlayAudio ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <div className="w-px h-4 bg-white/20"></div>
            <button 
              onClick={() => setAmbientEnabled(!ambientEnabled)} 
              className={`p-2 rounded-full transition-all ${ambientEnabled ? 'text-[#34d399] bg-[#064e3b]' : 'text-white/50 hover:bg-white/10 hover:text-white'}`}
              title="Som Ambiente"
            >
              <Wind className="w-4 h-4" />
            </button>
          </div>
          
          <div className="w-px h-6 bg-white/20"></div>

          <button onClick={() => {
            ambientEngine.stop();
            onRestart();
          }} className="text-emerald-500/60 hover:text-white transition-colors p-2 text-sm flex items-center gap-2 font-medium">
            <RotateCcw className="w-4 h-4" />
            Sair
          </button>
        </div>
      </div>

      {/* 3D BOOK SPREAD */}
      <motion.div 
        className="flex-1 flex flex-col items-center justify-center relative w-full perspective-[2000px]"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="w-full max-w-5xl rounded-[32px] min-h-[550px] bg-[#0c2e24]/90 backdrop-blur-xl border border-emerald-500/30 shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden relative book-container flex flex-col md:flex-row shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]" style={{ transformStyle: 'preserve-3d' }}>
          <PageTurnParticles trigger={currentPage} />
          
          {/* Book Spine Overlay */}
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-16 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#02110c]/80 to-transparent z-30 pointer-events-none drop-shadow-2xl border-x border-[#02110c]/40" />

          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={currentPage}
              custom={direction}
              variants={flipVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.8, ease: [0.645, 0.045, 0.355, 1] }}
              className="flex-1 flex flex-col md:flex-row w-full h-full relative z-20 origin-center"
            >
              {/* LEFT PAGE: STORY & IMAGE */}
              <div className="group flex-1 border-b md:border-b-0 md:border-r border-[#02110c]/60 flex flex-col relative overflow-hidden bg-gradient-to-br from-[#0c2e24] to-[#0a261d]">
                <div className="absolute inset-0 w-full h-full z-0">
                   <img src={page.image} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt="Cena" />
                   <div className="absolute inset-0 bg-gradient-to-t from-[#02110c]/90 via-[#02110c]/60 to-black/20 pointer-events-none"></div>
                </div>

                <div className="relative z-10 flex items-center gap-2 m-6 md:m-12 mb-0 text-emerald-400/80 uppercase tracking-widest text-[10px] font-bold font-sans">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Capítulo 0{currentPage + 1}</span>
                </div>
                
                <div className="flex-1" />

                <div className="absolute bottom-8 left-8 right-8 md:bottom-12 md:left-12 md:right-12 space-y-4">
                  {isTextVisible && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>
                        <ReadAlongText text={pageText} isFullText={showFullText} isFallback={isFallback} fallbackProgress={fallbackProgress} />
                    </motion.div>
                  )}
                </div>

                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-20">                
                    <button onClick={() => setIsTextVisible(!isTextVisible)} className="flex items-center gap-2 bg-black/60 hover:bg-black/90 text-white rounded-full p-3 text-xs transition-colors backdrop-blur-md border border-white/10">
                        {isTextVisible ? <X className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
                    </button>
                    
                    <button onClick={() => setShowFullText(!showFullText)} className={`flex items-center gap-2 ${showFullText ? 'bg-amber-600' : 'bg-black/60'} hover:bg-black/90 text-white rounded-full p-3 text-xs transition-colors backdrop-blur-md border border-white/10`}>
                        <Maximize2 className="w-5 h-5" />
                    </button>
                        
                    {page.curiosity && page.curiosity.length > 0 && (
                          <div className="group relative">
                             <div className="absolute right-full mr-2 top-0 bg-black/90 text-white text-xs px-2 py-1 rounded hidden group-hover:block whitespace-nowrap">Curiosidade</div>
                             <button onClick={() => setShowCuriosity(!showCuriosity)} className="p-3 bg-blue-900/40 border border-blue-500/30 rounded-full text-blue-300 hover:bg-blue-800/60">
                                <Sparkles className="w-5 h-5" />
                             </button>
                          </div>
                    )}
                    {page.quiz && page.quiz.length > 0 && (
                          <div className="group relative">
                             <div className="absolute right-full mr-2 top-0 bg-black/90 text-white text-xs px-2 py-1 rounded hidden group-hover:block whitespace-nowrap">Responder Quiz</div>
                             <button onClick={() => setShowQuiz(true)} className="p-3 bg-amber-900/40 border border-amber-500/30 rounded-full text-amber-300 hover:bg-amber-800/60">
                                <HelpCircle className="w-5 h-5" />
                             </button>
                          </div>
                    )}
                </div>
              </div>

              {/* RIGHT PAGE: AR SCENE */}
              <div className="flex-1 p-6 md:p-12 relative flex flex-col bg-gradient-to-bl from-[#0c2e24] to-[#0a261d]">
                <div className="flex items-center justify-between gap-2 mb-6 text-emerald-400/80 uppercase tracking-widest text-[10px] font-bold font-sans px-2">
                  <span>Exploração em 3D</span>
                  <div className="flex gap-1.5">
                    {storyPages.map((_, idx) => (
                      <div key={idx} className={`w-1.5 h-1.5 rounded-full transition-colors ${idx === currentPage ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]' : 'bg-emerald-800'}`} />
                    ))}
                  </div>
                </div>

                {page.isFinale ? (
                  <div className="flex-1 relative flex flex-col gap-4 items-center justify-center p-4 bg-[#02110c]/40 rounded-2xl border border-emerald-900/40 shadow-inner">
                    <p className="text-center font-bold text-amber-400/90 text-sm mb-2">Escolha qual herói você quer ver em Realidade Aumentada aí na sua casa!</p>
                    <div className="flex w-full gap-2 h-full">
                       {storyPages.slice(0, 3).map((p, idx) => (
                          <div key={idx} className="flex-1 relative rounded-xl border border-emerald-900/30 overflow-hidden bg-black/40 shadow-inner group transition-all hover:border-emerald-500/50">
                             <div className="absolute inset-x-0 bottom-0 top-auto h-24 bg-gradient-to-t from-black/80 to-transparent pointer-events-none z-10" />
                             <ModelViewerDemo src={p.modelSrc!} iosSrc={p.iosSrc} />
                          </div>
                       ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 relative flex items-center justify-center p-2 bg-[#02110c]/40 rounded-2xl border border-emerald-900/40 shadow-inner group overflow-hidden transition-all hover:border-emerald-500/50">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#1a3d34_20%,transparent_70%)] opacity-30 rounded-2xl pointer-events-none" />
                    <ModelViewerDemo src={page.modelSrc!} iosSrc={page.iosSrc} />
                  </div>
                )}
                
                {/* AR BUTTON (DESKTOP QR CODE) */}
                <div className="mt-4 w-full hidden md:flex justify-center pb-2 z-10 relative">
                  <button 
                    onClick={() => setShowQrCode(true)}
                    className="bg-amber-500/90 backdrop-blur text-[#02110c] font-bold px-6 py-3 rounded-full shadow-[0_0_20px_rgba(251,191,36,0.5)] flex items-center gap-2 border border-amber-300 hover:scale-105 transition-transform"
                  >
                     <Smartphone className="w-5 h-5 text-[#02110c]" />
                     Ver em Realidade Aumentada
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* NAVIGATION CONTROLS */}
      <div className="mt-8 flex justify-center items-center gap-6">
        <button
          onClick={() => paginate(-1)}
          disabled={currentPage === 0}
          className="flex items-center justify-center p-4 rounded-full bg-neutral-900 border border-white/10 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-800 hover:border-amber-400/50 hover:text-amber-400 transition-all shadow-xl"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
        
        <button
          onClick={() => paginate(1)}
          disabled={currentPage === storyPages.length - 1}
          className="flex items-center justify-center p-4 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 shadow-[0_0_20px_rgba(234,88,12,0.4)] text-white disabled:opacity-30 disabled:cursor-not-allowed hover:scale-110 active:scale-95 transition-all"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>

      {/* QR CODE MODAL FOR AR */}
      <AnimatePresence>
        {showQrCode && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#0c2e24] border border-emerald-500/30 rounded-[32px] p-8 max-w-sm w-full relative shadow-[0_30px_60px_rgba(0,0,0,0.8)] text-center flex flex-col items-center"
            >
               <button 
                 onClick={() => setShowQrCode(false)}
                 className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/80 rounded-full text-white/50 hover:text-white transition-colors"
               >
                 <X className="w-5 h-5" />
               </button>
               
               <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 to-orange-600 flex items-center justify-center text-[#02110c] mb-6 shadow-[0_0_15px_rgba(251,191,36,0.4)]">
                 <QrCode className="w-8 h-8" />
               </div>
               
               <h3 className="text-2xl font-serif font-bold text-white mb-2">Escaneie com<br/>o seu Celular</h3>
               <p className="text-emerald-100/70 text-sm mb-6 leading-relaxed">
                 Aponte a câmera do seu telefone para o código abaixo para projetar esta cena na sua sala em tamanho real!
               </p>
               
               <div className="bg-white p-4 rounded-2xl mb-6 flex items-center justify-center">
                 <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=1&format=png&data=${encodeURIComponent(window.location.origin + "/ar/" + page.storyId + "/" + page.pageNumber)}`} alt="AR QR Code" className="w-[200px] h-[200px]" />
               </div>

               <p className="text-[11px] text-white/40 uppercase tracking-widest font-bold">Livre de Downloads e Aplicativos</p>
            </motion.div>
          </motion.div>
        )}
        {showQuiz && page.quiz && page.quiz.length > 0 && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
              <div className="bg-[#0c2e24] border border-amber-500/30 rounded-[32px] p-8 max-w-sm w-full relative shadow-[0_30px_60px_rgba(0,0,0,0.8)] text-center flex flex-col items-center">
                <button 
                  onClick={() => setShowQuiz(false)}
                  className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/80 rounded-full text-white/50 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <HelpCircle className="w-12 h-12 text-amber-400 mb-6" />
                <h3 className="text-2xl font-serif font-bold text-white mb-4">{page.quiz[0].question}</h3>
                <div className="flex flex-col gap-2 w-full">
                    {page.quiz[0].options.split(',').map((opt: string) => (
                        <button key={opt} onClick={() => {
                            if(opt.trim() === page.quiz[0].correct_answer.trim()) {
                                alert("Parabéns, você acertou!");
                                setShowQuiz(false);
                            } else {
                                alert("Tente novamente!");
                            }
                        }} className="w-full bg-emerald-900 border border-emerald-500/30 rounded-xl px-4 py-3 text-white hover:bg-emerald-800">
                            {opt.trim()}
                        </button>
                    ))}
                </div>
              </div>
            </div>
        )}
        {showCuriosity && page.curiosity && page.curiosity.length > 0 && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
              <div className="bg-[#0c2e24] border border-blue-500/30 rounded-[32px] p-8 max-w-sm w-full relative shadow-[0_30px_60px_rgba(0,0,0,0.8)] text-center flex flex-col items-center">
                <button 
                  onClick={() => setShowCuriosity(false)}
                  className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/80 rounded-full text-white/50 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <Sparkles className="w-12 h-12 text-blue-400 mb-6" />
                <h3 className="text-2xl font-serif font-bold text-white mb-4">Curiosidade</h3>
                <p className="text-white/90 text-md">{page.curiosity[0].content}</p>
              </div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
}
