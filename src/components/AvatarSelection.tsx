import { useState } from 'react';
import { motion } from 'motion/react';
import type { Avatar } from '../types';

const PREMADE_AVATARS: Avatar[] = [
  { id: '1', name: 'Léo', imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Aneka&backgroundColor=b6e3f4', voice: 'Zephyr' },
  { id: '2', name: 'Mila', imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix&backgroundColor=ffdfbf', voice: 'Arachne' },
  { id: '3', name: 'Beto', imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Mia&backgroundColor=f4b6d2', voice: 'Zephyr' },
  { id: '4', name: 'Alice', imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alice&backgroundColor=ffdfbf', voice: 'Arachne' },
  { id: '5', name: 'Sol', imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sol&backgroundColor=b6e3f4', voice: 'Zephyr' },
  { id: '6', name: 'Lua', imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Luna&backgroundColor=f4b6d2', voice: 'Arachne' },
  { id: '7', name: 'Davi', imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Davi&backgroundColor=c0aede', voice: 'Zephyr' }
];

interface AvatarSelectionProps {
  onSelect: (avatar: Avatar) => void;
  initialAvatar?: Avatar | null;
}

export function AvatarSelection({ onSelect, initialAvatar }: AvatarSelectionProps) {
  const [customName, setCustomName] = useState(initialAvatar?.name || '');

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 space-y-8 relative z-10">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-serif font-bold text-white tracking-tight drop-shadow-md">Quem vai entrar no portal?</h2>
        <p className="text-emerald-100/70 text-lg">Escolha seu personagem e coloque seu nome para começar a aventura mágica.</p>
        
        <div className="w-full max-w-sm mx-auto mt-4">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Digite o nome da criança..."
            className="w-full bg-[#0c2e24] text-white border border-emerald-700 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 placeholder:text-emerald-500/50"
          />
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-6">
        {PREMADE_AVATARS.map((avatar, i) => (
          <motion.button
            key={avatar.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect({ ...avatar, name: customName || avatar.name })}
            className={`group relative flex flex-col items-center gap-3 p-6 bg-[#0c2e24]/60 backdrop-blur-sm rounded-3xl border ${
              initialAvatar?.id === avatar.id ? 'border-amber-400' : 'border-emerald-900/50'
            } hover:border-amber-400 hover:shadow-[0_0_25px_rgba(251,191,36,0.2)] shadow-xl transition-all focus:outline-none`}
          >
            <div className="w-28 h-28 rounded-full overflow-hidden bg-emerald-950 border-4 border-emerald-900/50 group-hover:border-amber-400/50 transition-colors">
              <img src={avatar.imageUrl} alt={avatar.name} className="w-full h-full object-cover" />
            </div>
            <span className="font-serif text-lg font-bold text-white group-hover:text-amber-400 transition-colors">
              {avatar.name}
            </span>
          </motion.button>
        ))}
      </div>
      
      <p className="text-xs text-white/40 max-w-sm text-center pt-8">
        Nota para pais: Não pedimos fotos reais da criança para garantir a privacidade e segurança dos seus dados.
      </p>
    </div>
  );
}
