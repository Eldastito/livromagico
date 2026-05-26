import { useState, useEffect } from 'react';
import { Lock, Unlock, PlayCircle, Sparkles } from 'lucide-react';
import { useAuth } from './AuthProvider';

export function Library({ onStorySelect }: { onStorySelect: (storyId: string) => void }) {
  const [stories, setStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchLibrary = async () => {
      let headers = {};
      if (user) {
        const token = await user.getIdToken();
        headers = { 'Authorization': `Bearer ${token}` };
      }
      
      try {
        const r = await fetch('/api/me/library', { headers });
        console.log("Library raw response:", r.status, r.statusText);
        if (!r.ok) {
            const text = await r.text();
            throw new Error(`Failed to fetch library: ${r.status} - ${text}`);
        }
        const data = await r.json();
        console.log("Fetched library data:", data);
        if (Array.isArray(data)) {
          setStories(data);
        } else {
          console.error("Library data is not an array:", data);
          setStories([]);
        }
      } catch (e: any) {
        console.error("Failed to fetch library", e);
        setError(`Erro: ${e.message || e}`);
      } finally {
        setLoading(false);
      }
    };
    fetchLibrary();
  }, [user]);

  if (loading) return <div className="text-white text-center p-10">Carregando sua biblioteca...</div>;
  if (error) return <div className="text-red-400 text-center p-10">{error}</div>;
  if (stories.length === 0) return <div className="text-white text-center p-10">Nenhuma história encontrada na biblioteca.</div>;

  return (
    <div className="p-10">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-bold font-serif text-white mb-2">Minha Biblioteca</h1>
        <p className="text-neutral-400">Suas histórias e aventuras mágicas.</p>
      </header>

      <div className="grid md:grid-cols-3 gap-8">
        {stories.map(story => (
          <div key={story.id} className="bg-neutral-800 rounded-3xl p-6 border border-white/5 shadow-xl flex flex-col gap-4 hover:border-emerald-500/30 transition-colors">
            <div className="text-xl font-bold font-serif text-white">{story.title}</div>
            <div className="flex-1"></div>
            <button 
              disabled={!story.isUnlocked}
              onClick={() => onStorySelect(story.id)}
              className={`w-full py-4 rounded-full font-bold flex items-center justify-center gap-2 transition-all ${
                story.isUnlocked 
                  ? 'bg-gradient-to-r from-emerald-500 to-green-700 text-white hover:scale-105 shadow-lg shadow-emerald-900/20' 
                  : 'bg-neutral-900 text-neutral-500 border border-neutral-700'
              }`}
            >
              {story.isUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              {story.isUnlocked ? 'Ler Agora' : 'Bloqueado - Necessita Compra'}
            </button>
            {story.isUnlocked && (
              <button 
                onClick={() => window.location.href = `/ar/${story.id}/1`}
                className="w-full py-3 rounded-full font-semibold flex items-center justify-center gap-2 bg-amber-500/10 text-amber-500 border border-amber-500/30 hover:bg-amber-500/20 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Explorar em RA (Portal)
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
