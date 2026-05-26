import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, useGLTF, useAnimations } from '@react-three/drei';

function Model({ url }: { url: string }) {
  const { scene, animations } = useGLTF(url);
  const { actions } = useAnimations(animations, scene);

  React.useEffect(() => {
    if (animations && animations.length > 0) {
        actions[animations[0].name]?.play();
    }
  }, [animations, actions]);

  return <primitive object={scene} />;
}

export function AdvancedArViewer({ storyId, pageNumber }: { storyId: string, pageNumber: number }) {
  const modelUrl = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb"; 

  return (
    <div className="fixed inset-0 bg-black">
      <Canvas camera={{ position: [0, 1, 3], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <Environment preset="city" />
        <OrbitControls />
        <Suspense fallback={null}>
            <Model url={modelUrl} />
        </Suspense>
      </Canvas>
      
      {/* UI layer for interaction */}
      <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col items-center pointer-events-none z-50">
          <div className="bg-black/60 pointer-events-auto p-4 rounded-xl text-center backdrop-blur-md">
             <h2 className="text-white font-bold text-xl">Mundo Imersivo (Ativo)</h2>
             <p className="text-white/70 text-sm">História: {storyId} - Cena: {pageNumber}</p>
          </div>
      </div>
    </div>
  );
}
