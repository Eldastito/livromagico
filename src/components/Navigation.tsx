import { BookOpen, LogOut, LogIn, Settings } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

export function Navigation({ onNavigate }: { onNavigate?: (mode: 'landing' | 'demo' | 'admin' | 'library') => void }) {
  const { user } = useAuth();
  
  const handleLogout = async () => {
    await signOut(auth);
  };

  const navigate = (e: React.MouseEvent<HTMLAnchorElement>, mode: 'landing' | 'demo' | 'admin' | 'library', hash: string) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(mode);
      setTimeout(() => {
        window.location.hash = hash;
      }, 100);
    } else {
      window.location.hash = hash;
    }
  };

  return (
    <header className="relative z-50 w-full pt-8 pb-4">
      <div className="mx-auto max-w-6xl px-6 md:px-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-amber-300 to-emerald-600 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(251,191,36,0.3)]">
            <span className="text-2xl font-bold text-[#02110c]">L</span>
          </div>
          <span className="text-xl font-medium tracking-tight text-emerald-50">Léo & o Portal</span>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-xs uppercase tracking-widest text-emerald-300/70 font-bold">
          <a href="/#como-funciona" onClick={(e) => navigate(e, 'landing', 'como-funciona')} className="hover:text-emerald-100 transition-colors">O Projeto</a>
          <a href="#" onClick={(e) => navigate(e, 'library', '')} className="hover:text-emerald-100 transition-colors">Biblioteca</a>
          <a href="/#pre-venda" onClick={(e) => navigate(e, 'landing', 'pre-venda')} className="hover:text-amber-400 transition-colors text-amber-400 font-bold underline underline-offset-4 decoration-amber-400">Pré-Venda</a>
          <a href="/#para-escolas" onClick={(e) => navigate(e, 'landing', 'para-escolas')} className="hover:text-emerald-100 transition-colors">Para Escolas</a>
          {user ? (
            <button onClick={handleLogout} className="flex items-center gap-2 hover:text-emerald-100 transition-colors">
              <LogOut className="w-4 h-4" /> Sair
            </button>
          ) : (
             <a href="#" onClick={(e) => navigate(e, 'library', '')} className="flex items-center gap-2 hover:text-emerald-100 transition-colors">
              <LogIn className="w-4 h-4" /> Entrar
            </a>
          )}
          {user?.email === 'eldastito@gmail.com' && (
             <a href="#" onClick={(e) => navigate(e, 'admin', '')} className="flex items-center gap-2 hover:text-emerald-100 transition-colors">
               <Settings className="w-4 h-4" /> Admin
             </a>
          )}
        </nav>
      </div>
    </header>
  );
}
