import { useState } from 'react';
import { useAuth } from './components/AuthProvider';
import { Navigation } from './components/Navigation';
import { StoryBook } from './components/StoryBook';
import { Library } from './components/Library';
import { Login } from './components/Login';
import { PurchaseButton } from './components/PurchaseButton';
import { StoryBuilder } from './components/StoryBuilder';
import { ARStage } from './components/ARStage';
import { PlayCircle, ShieldCheck, Sparkles, BookHeart, BookOpenText, Wand2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [currentMode, setCurrentMode] = useState<'landing' | 'demo' | 'admin' | 'library'>('landing');
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const { user } = useAuth();
  
  // Conditional logic: Only restrict sensitive modes if not logged in.
  if (!user && (currentMode === 'library' || currentMode === 'admin')) {
    return <div className="min-h-screen bg-neutral-900 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-white text-3xl mb-6">Acesso Protegido</h1>
        <Login />
      </div>
    </div>;
  }
  
  // Check for AR mode
  const path = window.location.pathname;
  if (path.startsWith('/ar/')) {
    const parts = path.split('/'); 
    const storyId = parts[2] || 'default-story';
    const pageNumber = parseInt(parts[3] || '1', 10);
    return <ARStage storyId={storyId} pageNumber={pageNumber} />;
  }

  if (currentMode === 'demo' || (currentMode === 'library' && activeStoryId)) {
    return (
      <div className="min-h-screen bg-[#02110c] text-white font-sans overflow-x-hidden flex flex-col relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#0a3d2e_0%,#02110c_70%)] opacity-80 pointer-events-none"></div>
        <Navigation onNavigate={setCurrentMode} />
        <main className="relative z-10 flex-1">
          <StoryBook onRestart={() => setCurrentMode('landing')} />
        </main>
      </div>
    );
  }

  if (currentMode === 'library') {
    return (
      <div className="min-h-screen bg-[#02110c] text-white font-sans overflow-x-hidden flex flex-col relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#0a3d2e_0%,#02110c_70%)] opacity-80 pointer-events-none"></div>
        <Navigation onNavigate={setCurrentMode} />
        <main className="relative z-10 flex-1">
          <Library onStorySelect={(id) => { setActiveStoryId(id); setCurrentMode('demo'); }} />
        </main>
      </div>
    );
  }

  if (currentMode === 'admin') {
     return (
       <div className="min-h-screen bg-[#02110c] text-white font-sans overflow-x-hidden flex flex-col relative">
          <div className="absolute inset-0 bg-[#02110c] pointer-events-none"></div>
          <Navigation onNavigate={setCurrentMode} />
          <main className="relative z-10 flex-1 p-6">
            <StoryBuilder onExit={() => setCurrentMode('landing')} />
          </main>
       </div>
     );
  }

  return (
    <div className="min-h-screen bg-[#02110c] text-white font-sans overflow-x-hidden flex flex-col relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#0a3d2e_0%,#02110c_70%)] opacity-80 pointer-events-none"></div>
      <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-green-900 rounded-full blur-[120px] opacity-30 pointer-events-none"></div>
      <div className="absolute top-[40%] right-[-100px] w-[500px] h-[500px] bg-amber-900 rounded-full blur-[150px] opacity-20 pointer-events-none"></div>

      <Navigation onNavigate={setCurrentMode} />
      
      <main className="relative z-10 flex-1">
        {/* HERO SECTION */}
        <section className="relative pt-20 pb-24 overflow-hidden z-10 w-full px-10">
          <div className="relative mx-auto max-w-5xl text-center flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-900/40 border border-emerald-500/30 rounded-full text-[10px] uppercase tracking-[0.2em] text-emerald-300 mb-6">
                <Sparkles className="w-4 h-4" />
                Educação reinventada com tecnologia
              </div>
              
              <h1 className="text-5xl md:text-7xl font-serif font-bold leading-[1.1] mb-6 drop-shadow-lg">
                Transforme o tempo de tela <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-orange-400">em uma grande aventura.</span>
              </h1>
              
              <p className="mt-4 text-xl text-emerald-100/80 mb-8 max-w-2xl mx-auto leading-relaxed text-balance">
                "Léo e o Portal dos Bichos" mergulha seu filho em uma história onde a leitura ganha vida com realidade aumentada, narração mágica e descobertas surpreendentes. Sem instalar, sem complicar.
              </p>
              
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-8">
                <button
                  onClick={() => setCurrentMode('demo')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-5 bg-gradient-to-r from-amber-500 to-orange-600 rounded-full font-bold text-lg shadow-[0_10px_30px_rgba(234,88,12,0.3)] hover:scale-105 transition-transform"
                >
                  <PlayCircle className="w-5 h-5 text-white" />
                  Iniciar Aventura Grátis
                </button>
              </div>
              
              <p className="mt-10 flex items-center justify-center gap-2 text-xs text-white/40">
                <ShieldCheck className="w-4 h-4 text-emerald-500/60" />
                Ambiente 100% seguro para crianças. Zero coleta de dados.
              </p>
            </motion.div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="py-24 relative z-10" id="como-funciona">
          <div className="mx-auto max-w-5xl px-10">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-serif font-bold text-white drop-shadow-lg">Por que eles vão adorar?</h2>
              <p className="mt-4 text-lg text-emerald-100/70">A magia mora nos detalhes que despertam a curiosidade.</p>
            </motion.div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: 'Imersão Total',
                  desc: 'Com a realidade aumentada, os animais pulam da história direto para o quarto da criança. O aprendizado torna-se tátil e real.',
                  icon: Wand2,
                },
                {
                  title: 'Narração Mágica',
                  desc: 'Cada palavra lida com carinho e expressão. Perfeito para acompanhar a fase de alfabetização e construir vocabulário.',
                  icon: BookHeart,
                },
                {
                  title: 'Acessível na hora',
                  desc: 'Funciona diretamente no celular ou tablet. Sem downloads, sem configurações, a pura magia do aprendizado.',
                  icon: BookOpenText,
                }
              ].map((feature, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.2 }}
                  className="flex flex-col items-center text-center p-8 bg-neutral-900/50 backdrop-blur-sm rounded-[32px] border border-white/10 shadow-2xl hover:border-emerald-500/30 transition-colors"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-600 flex items-center justify-center text-[#02110c] mb-6 shrink-0 shadow-[0_0_15px_rgba(251,191,36,0.4)]">
                    <feature.icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-serif font-bold text-white mb-3">{feature.title}</h3>
                  <p className="text-sm text-emerald-100/70 leading-relaxed text-balance">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* PRE-SALE CTA */}
        <section className="py-24 relative z-10" id="pre-venda">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mx-auto max-w-4xl px-10 text-center"
          >
            <h2 className="text-4xl md:text-5xl font-serif font-bold tracking-tight mb-6 drop-shadow-lg text-white">
              Garanta acesso VIP na pré-venda.
            </h2>
            <p className="text-lg text-emerald-100/70 mb-10 text-balance max-w-2xl mx-auto">
              Seja um dos primeiros a explorar todas as histórias e animais. Apoie o desenvolvimento desse projeto educacional e receba atualizações exclusivas.
            </p>
            
            <div className="bg-[#0c2e24] rounded-3xl p-8 md:p-12 border border-emerald-500/20 max-w-2xl mx-auto shadow-2xl">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 text-left">
                <div>
                  <h3 className="text-xl font-serif font-bold text-white mb-4 drop-shadow-lg">Acesso Vitalício + Bonus</h3>
                  <ul className="space-y-3 text-sm text-emerald-100/70">
                    <li className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-amber-400" /> Histórias sem limite</li>
                    <li className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-amber-400" /> Todos os novos bichos (RA)</li>
                    <li className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-amber-400" /> Narração completa</li>
                  </ul>
                </div>
                <div className="flex flex-col items-center shrink-0">
                  <span className="text-emerald-500/60 line-through text-lg">R$ 49,90</span>
                  <span className="text-5xl font-bold text-amber-400 mb-4 drop-shadow-lg">R$ 19<span className="text-2xl">,90</span></span>
                  <PurchaseButton />
                </div>
              </div>
            </div>
          </motion.div>
        </section>
        
        {/* B2B TEASER */}
        <section className="py-20 relative z-10 border-t border-emerald-500/20 text-center">
          <div className="mx-auto max-w-3xl px-10">
            <h3 className="text-xl font-serif font-bold text-white mb-4 drop-shadow-lg">Para escolas e editoras</h3>
            <p className="text-emerald-100/70 mb-6 text-sm">
              Potencializamos histórias com tecnologia de ponta. Vamos transformar o aprendizado?
            </p>
            <a href="mailto:contato@projetolivro.com" className="text-amber-400 font-bold hover:text-white underline decoration-2 underline-offset-4 transition-colors">Falar com consultor</a>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-emerald-500/20 py-8 px-10">
        <div className="mx-auto max-w-5xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex gap-8 text-center md:text-left">
            <div>
              <div className="text-2xl font-bold font-serif text-white">30+</div>
              <div className="text-[10px] text-emerald-500/60 uppercase font-bold">Animais Catalogados</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-serif text-white">Zero</div>
              <div className="text-[10px] text-emerald-500/60 uppercase font-bold">App Downloads</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-serif text-white">4k</div>
              <div className="text-[10px] text-emerald-500/60 uppercase font-bold">Modelos 3D</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-[#02110c] bg-gray-500 flex items-center justify-center text-[10px] font-bold text-white">MJ</div>
              <div className="w-8 h-8 rounded-full border-2 border-[#02110c] bg-emerald-600 flex items-center justify-center text-[10px] font-bold text-white">+85</div>
            </div>
            <p className="text-xs text-white/40 max-w-[150px]">Pais já garantiram o acesso VIP este mês.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
