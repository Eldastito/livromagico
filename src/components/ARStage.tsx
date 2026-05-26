import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, useAnimations, useGLTF } from '@react-three/drei';
import { motion, AnimatePresence } from 'motion/react';
import { RpgProvider, useRpg } from './RpgStateManager';
import { TtsPlayer } from './TtsPlayer';
import { useAuth } from './AuthProvider';

function Model({ url, animationName }: { url: string, animationName: string }) {
  const { scene, animations } = useGLTF(url);
  const { actions } = useAnimations(animations, scene);

  React.useEffect(() => {
    if (animations.length > 0) {
      const animationToPlay = animations.find(a => a.name === animationName) || animations[0];
      const action = actions[animationToPlay.name];
      
      if (action) {
        // Suaviza a transição entre animações (0.5s)
        action.reset().fadeIn(0.5).play();
        
        // Retorna cleanup para fadeOut
        return () => { action.fadeOut(0.5); };
      } else {
        console.warn(`Animation ${animationName} not found, playing: ${animations[0].name}`);
        animations[0] && actions[animations[0].name]?.reset().fadeIn(0.5).play();
      }
    }
  }, [animations, actions, animationName]);

  return <primitive object={scene} />;
}

function RpgModelController() {
  const { state, isPlayingAudio } = useRpg();
  const animationToUse = isPlayingAudio ? "talking" : (state?.personagemAnimacao || "idle");
  return <Model url="https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb" animationName={animationToUse} />;
}
function RpgContent({ storyId, pageNumber }: { storyId: string, pageNumber: number }) {
  const { state, makeChoice, isLoading, error, isPlayingAudio, setIsPlayingAudio } = useRpg();
  console.log("RpgContent rendered", { state, makeChoice, isLoading, error, isPlayingAudio });

  return (
    <div className="absolute inset-0 z-[1000] flex flex-col justify-center items-center pointer-events-none">
      {state?.narrativaText && (
          <TtsPlayer 
            text={state.narrativaText}
            voice={state.voiceName || 'Zephyr'}
            onStart={() => setIsPlayingAudio(true)}
            onEnd={() => setIsPlayingAudio(false)}
          />
      )}
      <div className="pointer-events-auto">
        {error && (
            <div className="bg-red-500 text-white p-6 rounded-3xl mb-10 text-center font-bold">
                {error}
                <button onClick={() => window.location.reload()} className="block mt-4 underline">Recarregar App</button>
            </div>
        )}
        
        <AnimatePresence mode="wait">
            {!state && !isLoading && !error ? (
                <motion.button 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-8 px-12 rounded-full text-3xl shadow-2xl border-4 border-white cursor-pointer" 
                    onClick={(e) => {
                        e.stopPropagation();
                        console.log("Button clicked!");
                        makeChoice('Iniciar');
                    }}
                >
                    Iniciar Aventura!
                </motion.button>
            ) : isLoading ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-white text-2xl font-bold bg-black/50 p-6 rounded-2xl">
                    Carregando aventura...
                </motion.div>
            ) : state ? (
                <motion.div 
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="bg-black/70 p-6 rounded-3xl text-center backdrop-blur-md max-w-sm w-full border-2 border-white/20 pointer-events-auto"
                >
                    <h2 className="text-white font-bold text-xl mb-6 leading-tight">{state.narrativaText}</h2>
                    <div className="flex flex-col gap-3">
                        {state.opcoesRPG.map((op) => (
                            <motion.button 
                                key={op.id} 
                                whileTap={{ scale: 0.95 }}
                                className="bg-white text-blue-900 font-bold py-4 px-6 rounded-2xl text-lg shadow-lg" 
                                disabled={isLoading} 
                                onClick={() => makeChoice(op.texto)}
                            >
                                {op.texto}
                            </motion.button>
                        ))}
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function ARStage({ storyId, pageNumber }: { storyId: string, pageNumber: number }) {
  const { user } = useAuth();
  return (
    <RpgProvider storyId={storyId} currentPage={pageNumber} user={user}>
        <div className="relative w-full h-screen">
            <div className="absolute inset-0 z-0">
                <Canvas camera={{ position: [0, 1, 3], fov: 50 }} style={{ background: 'transparent' }}>
                    <ambientLight intensity={0.5} />
                    <directionalLight position={[10, 10, 5]} intensity={1} />
                    
                    <Environment preset="city" background />
                    
                    <OrbitControls />
                    <Suspense fallback={null}>
                        <RpgModelController />
                    </Suspense>
                </Canvas>
            </div>
            
            <RpgContent storyId={storyId} pageNumber={pageNumber} />
        </div>
    </RpgProvider>
  );
}
