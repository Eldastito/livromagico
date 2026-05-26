import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit2, Save, X, Image as ImageIcon, Box, UploadCloud, FolderOpen, Sparkles, Eye } from 'lucide-react';
import { ModelViewerDemo } from './ModelViewerDemo';

interface StoryPage {
  id: string;
  page_number: number;
  image: string;
  text_content: string;
  voice_name: string;
  model_src: string;
  ios_src: string;
  ambient_theme: string;
  is_finale: boolean;
}

export function StoryBuilder({ onExit }: { onExit: () => void }) {
  const [pages, setPages] = useState<StoryPage[]>([]);
  const [choices, setChoices] = useState<any[]>([]);
  const [quiz, setQuiz] = useState<any[]>([]);
  const [curiosity, setCuriosity] = useState<any[]>([]);
  const [newChoiceLabel, setNewChoiceLabel] = useState("");
  const [newChoiceNextPage, setNewChoiceNextPage] = useState("");
  const [newQuizData, setNewQuizData] = useState({ question: "", correct_answer: "", options: "" });
  const [newCuriosityContent, setNewCuriosityContent] = useState("");
  const [editingPage, setEditingPage] = useState<Partial<StoryPage> | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [generationPrompt, setGenerationPrompt] = useState("");
  const [showAIPrompt, setShowAIPrompt] = useState(false);
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState(false);
  const [mediaItems, setMediaItems] = useState<any[]>([]);
  const [mediaTargetField, setMediaTargetField] = useState<'image' | 'model_src' | 'ios_src' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [storyBasePrompt, setStoryBasePrompt] = useState("");
  const [storyId, setStoryId] = useState<string>("default-story");
  const [stories, setStories] = useState<any[]>([]);

  useEffect(() => {
    fetchStories();
    fetchMedia();
  }, []);

  useEffect(() => {
    fetchPages();
    const current = stories.find((s: any) => s.id === storyId);
    if (current) setStoryBasePrompt(current.base_prompt || "");
  }, [storyId, stories]);

  useEffect(() => {
    if (editingPage?.id) {
        fetchChoices();
        fetchQuiz();
        fetchCuriosity();
    }
  }, [editingPage?.id]);

  const fetchChoices = async () => {
    if(!editingPage?.id) return;
    const res = await fetch(`/api/pages/${editingPage.id}/choices`);
    if(res.ok) setChoices(await res.json());
  };

  const fetchQuiz = async () => {
    if(!editingPage?.id) return;
    const res = await fetch(`/api/pages/${editingPage.id}/quiz`);
    if(res.ok) setQuiz(await res.json());
  };

  const fetchCuriosity = async () => {
    if(!editingPage?.id) return;
    const res = await fetch(`/api/pages/${editingPage.id}/curiosity`);
    if(res.ok) setCuriosity(await res.json());
  };

  const addChoice = async () => {
    if(!editingPage?.id || !newChoiceLabel || !newChoiceNextPage) return;
    const res = await fetch(`/api/pages/${editingPage.id}/choices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: newChoiceLabel, next_page_id: newChoiceNextPage })
    });
    if(res.ok) {
        fetchChoices();
        setNewChoiceLabel("");
        setNewChoiceNextPage("");
    }
  };

  const deleteChoice = async (id: string) => {
    await fetch(`/api/choices/${id}`, { method: 'DELETE' });
    fetchChoices();
  };

  const fetchStories = async () => {
    const res = await fetch(`/api/stories`);
    if (res.ok) setStories(await res.json());
  };

  const createNewStory = async () => {
    const res = await fetch(`/api/stories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Nova História ' + (stories.length + 1) })
    });
    if (res.ok) {
      const data = await res.json();
      setStoryId(data.id);
      fetchStories();
    }
  };

  const publishStory = async () => {
    try {
      const res = await fetch(`/api/stories/${storyId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: true })
      });
      if (res.ok) {
        fetchStories();
      }
    } catch(e) {
      console.error("Erro ao publicar:", e);
    }
  };

  const printPdf = () => {
    const printWindow = window.open('', '_blank');
    if(!printWindow) {
      alert("Permita popups para poder gerar o PDF.");
      return;
    }
    
    let html = `
    <html>
      <head>
        <title>Imprimir Livro</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;600;700&display=swap');
          body { font-family: 'Inter', sans-serif; margin: 0; padding: 0; background: #fff; color: #000; }
          .page { width: 210mm; height: 297mm; page-break-after: always; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; text-align: center; overflow: hidden; box-sizing: border-box; padding: 0; }
          .page .img-container { width: 100%; height: 50%; position: relative; overflow: hidden; padding: 20px; box-sizing: border-box; }
          .page img.main-img { width: 100%; height: 100%; object-fit: cover; border-radius: 16px; border: 4px solid #0c2e24; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
          .page .text-container { margin-top: 5%; padding: 0 40px; flex: 1; }
          .text { font-family: 'Playfair Display', serif; font-size: 26px; line-height: 1.6; color: #1a1a1a; }
          .page-number { position: absolute; bottom: 20mm; font-size: 14px; color: #888; font-family: sans-serif; }
          
          .qr-container { position: absolute; bottom: 15mm; right: 15mm; text-align: center; display: flex; flex-direction: row; align-items: center; justify-content: center; background: #fff; padding: 12px; border: 2px solid #0a3d2e; border-radius: 16px; box-shadow: 0 5px 15px rgba(0,0,0,0.1); gap: 12px; z-index: 10; max-width: 300px; }
          .qr-container img { width: 70px; height: 70px; }
          .qr-text { font-size: 12px; color: #0a3d2e; font-family: 'Inter', sans-serif; font-weight: 700; text-align: left; }
          .qr-text span.highlight { color: #d97706; }

          /* Cover style */
          .cover { justify-content: center; background: #fdfbf7; border: 20px solid #0c2e24; }
          .cover h1 { font-family: 'Playfair Display', serif; font-size: 54px; color: #0a3d2e; margin-bottom: 20px; padding: 0 40px; }
          .cover .subtitle { font-family: 'Inter', sans-serif; font-size: 20px; color: #666; margin-top: 40px; max-width: 80%; line-height: 1.5; }
          
          .ar-instruction { position: absolute; top: 15mm; left: 15mm; background: #fff; border: 2px solid #d97706; border-radius: 12px; padding: 10px 15px; font-weight: bold; color: #d97706; z-index: 10; font-size: 12px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }

          @media print {
            body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .page { page-break-after: always; margin: 0; border: none; }
          }
        </style>
      </head>
      <body>`;
      
    // Cover Page
    const currentStory = stories.find(s => s.id === storyId);
    html += `
      <div class="page cover">
        <h1>${currentStory?.title || 'História'}</h1>
        <div class="text" style="color: #6a9b8b">Edição Mágica Interativa</div>
        <div class="subtitle">Este livro ganha vida!<br/>Procure os quadros de Realidade Aumentada nas páginas e aponte a câmera do seu celular para ver os personagens saltarem da página.</div>
      </div>
    `;
      
    pages.forEach(p => {
      const readableText = p.text_content.replace(/{name}/g, 'Leitor').replace(/\n/g, '<br/>');
      const arUrl = window.location.origin + "/ar/" + storyId + "/" + p.page_number;
      const qrUrl = "https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=1&format=png&data=" + encodeURIComponent(arUrl);
      
      html += `
        <div class="page">
          ${p.model_src ? `<div class="ar-instruction">✨ Magia AR Ativa!</div>` : ''}
          ${p.image ? `<div class="img-container"><img class="main-img" src="${p.image}" /></div>` : '<div class="img-container" style="background:#eee"></div>'}
          <div class="text-container">
            <div class="text">${readableText}</div>
          </div>
          <div class="page-number">- ${p.page_number} -</div>
          ${p.model_src ? `
          <div class="qr-container">
            <img src="${qrUrl}" />
            <div class="qr-text">
               Aponte a câmera<br/>
               para ver a <span class="highlight">Cena em 3D</span><br/>
               e ouvir a história!
            </div>
          </div>
          ` : ''}
        </div>
      `;
    });
    
    html += `
      <script>
        window.onload = () => { setTimeout(() => { window.print(); }, 1500); }
      </script>
      </body>
    </html>`;
    
    printWindow.document.write(html);
    printWindow.document.close();
  };


  const saveStoryPrompt = async (val: string) => {
    setStoryBasePrompt(val);
    await fetch(`/api/stories/${storyId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base_prompt: val })
    });
  };

  const fetchMedia = async () => {
    const res = await fetch('/api/media');
    if (res.ok) setMediaItems(await res.json());
  };

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    const res = await fetch('/api/media', {
      method: 'POST',
      body: formData
    });
    
    if (res.ok) {
      fetchMedia();
    }
  };

  const deleteMedia = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // if (!window.confirm('Você tem certeza que deseja excluir esta mídia?')) return; // bypassed for iframe compatibility
    const res = await fetch(`/api/media/${id}`, { method: 'DELETE' });
    if (res.ok) fetchMedia();
  };

  const selectMedia = (url: string) => {
    if (editingPage && mediaTargetField) {
      setEditingPage({ ...editingPage, [mediaTargetField]: url });
    }
    setMediaLibraryOpen(false);
  };

  const openMediaLibrary = (field: 'image' | 'model_src' | 'ios_src') => {
    setMediaTargetField(field);
    setMediaLibraryOpen(true);
  };

  const generateImageAI = async () => {
    if (!generationPrompt.trim() || !editingPage) return;
    setGeneratingAI(true);
    try {
      const fullPrompt = storyBasePrompt ? `${storyBasePrompt}, ${generationPrompt}` : generationPrompt;
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: fullPrompt })
      });
      const data = await res.json();
      if (!res.ok) {
        alert("Erro da IA: " + data.error);
      } else if (data.url) {
        setEditingPage({ ...editingPage, image: data.url });
        setShowAIPrompt(false);
        fetchMedia(); // refresh library
      }
    } catch (e) {
      alert("Erro ao conectar com servidor");
    }
    setGeneratingAI(false);
  };
  
  const generateStoryContentAI = async () => {
    if (!generationPrompt.trim() || !editingPage) return;
    setGeneratingAI(true);
    try {
      const res = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: generationPrompt, context: storyBasePrompt })
      });
      const data = await res.json();
      if (!res.ok) {
        alert("Erro da IA: " + (data.error || "Erro desconhecido"));
      } else {
        setEditingPage({ 
          ...editingPage, 
          text_content: data.text_content || editingPage.text_content 
        });
        // If image prompt was provided, we could optionally trigger image generation here too
        if(data.image_prompt) {
           // Optionally set this as new generationPrompt or auto-trigger image gen
           // Let's just set the text for now
        }
        setShowAIPrompt(false);
      }
    } catch (e) {
      alert("Erro ao conectar com servidor");
    }
    setGeneratingAI(false);
  };

  const fetchPages = async () => {
    setLoading(true);
    const res = await fetch(`/api/stories/${storyId}/pages`);
    if(res.ok) {
      const data = await res.json();
      setPages(data);
    }
    setLoading(false);
  };

  const savePage = async () => {
    if(!editingPage) return;
    const res = await fetch(`/api/stories/${storyId}/pages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingPage)
    });
    if(res.ok) {
      setEditingPage(null);
      fetchPages();
    }
  };

  const deletePage = async (id: string) => {
    // if(!window.confirm('Tem certeza?')) return; // bypassed for iframe compatibility
    await fetch(`/api/stories/${storyId}/pages/${id}`, { method: 'DELETE' });
    fetchPages();
  };

  return (
    <div className="max-w-6xl mx-auto w-full flex flex-col min-h-[80vh] relative z-20">
      <div className="flex items-center justify-between mb-8 bg-[#0c2e24]/80 p-6 rounded-2xl border border-emerald-500/30">
        <div>
          <h2 className="text-3xl font-serif font-bold text-emerald-50 mb-2">Construtor de Histórias</h2>
          <div className="flex items-center gap-4 mt-2">
            <select 
              value={storyId} 
              onChange={e => setStoryId(e.target.value)}
              className="bg-black/50 border border-emerald-500/30 rounded-lg px-3 py-1.5 text-white text-sm outline-none"
            >
              {stories.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
            <button onClick={createNewStory} className="text-emerald-400 hover:text-emerald-300 text-sm font-bold flex items-center gap-1">
              <Plus className="w-4 h-4" /> Nova História
            </button>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={printPdf} className="px-4 py-2 bg-emerald-600/30 text-emerald-200 rounded-xl hover:bg-emerald-600/50 font-bold transition-colors">
            Gerar PDF (Print)
          </button>
          <button onClick={publishStory} className="px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-500 font-bold transition-colors">
            Publicar / Finalizar
          </button>
          <button onClick={onExit} className="px-4 py-2 bg-red-500/20 text-red-300 rounded-xl hover:bg-red-500/30 font-bold transition-colors">
            Voltar
          </button>
        </div>
      </div>

      <div className="bg-[#02110c]/80 border border-purple-500/30 rounded-2xl p-4 mb-8 flex flex-col md:flex-row gap-4 items-center">
         <div className="flex-1 w-full">
            <label className="block text-xs font-bold text-purple-300 mb-1">
               <Sparkles className="w-3 h-3 inline mr-1" />
               Prompt Base Global (Consistência de Personagem e Estilo)
            </label>
            <input 
              type="text" 
              value={storyBasePrompt} 
              onChange={e => setStoryBasePrompt(e.target.value)}
              onBlur={() => saveStoryPrompt(storyBasePrompt)}
              className="w-full bg-black/50 border border-purple-500/30 rounded-lg px-4 py-2 text-white text-sm outline-none focus:border-purple-400"
              placeholder="Ex: No estilo de ilustração infantil 3D, um pequeno garoto de camiseta azul e cabelo castanho..."
            />
         </div>
      </div>

      {mediaLibraryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#02110c] border border-emerald-500/30 w-full max-w-4xl p-6 rounded-2xl flex flex-col h-[80vh]">
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-2xl font-bold font-serif text-amber-400">Biblioteca de Mídia</h3>
               <button onClick={() => setMediaLibraryOpen(false)} className="text-white/50 hover:text-white p-2">
                 <X className="w-5 h-5" />
               </button>
            </div>
            
            <div className="flex gap-4 mb-6">
              <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 rounded-lg text-sm font-bold hover:bg-emerald-500 text-white">
                 <UploadCloud className="w-4 h-4" /> Enviar Novo Arquivo
              </button>
              <input type="file" ref={fileInputRef} className="hidden" onChange={uploadFile} />
            </div>

            <div className="flex-1 overflow-y-auto pb-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 {mediaItems.map(m => (
                    <div key={m.id} onClick={() => selectMedia(m.url)} className="relative group cursor-pointer border border-white/10 rounded-xl overflow-hidden bg-white/5 hover:border-amber-400">
                       <div className="aspect-square bg-black/50 flex items-center justify-center relative">
                          {m.type === 'image' ? (
                             <img src={m.url} className="w-full h-full object-cover" />
                          ) : (
                             <Box className="w-12 h-12 text-white/20" />
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                             <span className="text-white font-bold text-sm">Selecionar</span>
                          </div>
                          <button onClick={(e) => deleteMedia(m.id, e)} className="absolute top-2 right-2 p-1.5 bg-red-500/80 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity">
                             <Trash2 className="w-4 h-4" />
                          </button>
                       </div>
                       <div className="p-2 truncate text-xs text-emerald-100">{m.name}</div>
                    </div>
                 ))}
                 {mediaItems.length === 0 && (
                   <p className="text-white/40 col-span-full py-10 text-center">Nenhuma mídia enviada ainda.</p>
                 )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8 flex-1">
        {/* Lado esquerdo: Lista de páginas */}
        <div className="bg-[#02110c]/80 rounded-2xl border border-white/10 p-6 overflow-y-auto max-h-[70vh]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-amber-400">Páginas</h3>
            <button 
              onClick={() => setEditingPage({ page_number: pages.length + 1, image: '', text_content: '', model_src: '', ios_src: '', ambient_theme: 'none', is_finale: false })}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 rounded-lg text-sm font-bold hover:bg-emerald-500"
            >
              <Plus className="w-4 h-4" /> Nova Cena
            </button>
          </div>

          {loading ? <p className="text-white/50">Carregando...</p> : (
            <div className="flex flex-col gap-4">
              {pages.map((p, index) => (
                <div key={p.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex gap-4 items-center">
                  <div className="w-16 h-16 rounded-md bg-black/50 overflow-hidden shrink-0 relative">
                    {p.image ? (
                      <img src={p.image} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/20"><ImageIcon /></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-emerald-100">Página {p.page_number}</h4>
                    <p className="text-xs text-emerald-100/50 line-clamp-1">{p.text_content}</p>
                    <div className="flex gap-2 mt-2">
                       {p.model_src && <span className="text-[10px] px-2 py-0.5 bg-blue-500/20 text-blue-300 text-rounded rounded">3D</span>}
                       {p.is_finale ? <span className="text-[10px] px-2 py-0.5 bg-amber-500/20 text-amber-300 text-rounded rounded">Final</span> : null}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingPage(p)} className="p-2 hover:bg-white/10 rounded-lg text-emerald-300"><Edit2 className="w-4 h-4"/></button>
                    <button onClick={() => deletePage(p.id)} className="p-2 hover:bg-red-500/20 rounded-lg text-red-400"><Trash2 className="w-4 h-4"/></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Lado direito: Editor */}
        <div className="bg-[#0c2e24] rounded-2xl border border-emerald-500/20 p-6">
          {editingPage ? (
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold text-emerald-50">Editando Cena</h3>
                <button onClick={() => setEditingPage(null)} className="text-white/50 hover:text-white"><X className="w-5 h-5"/></button>
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-300 mb-1">Cena (Número/Ordem)</label>
                <input type="number" 
                       value={editingPage.page_number} 
                       onChange={e => setEditingPage({...editingPage, page_number: Number(e.target.value)})}
                       className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-4 py-2 text-white outline-none focus:border-amber-400" />
              </div>

              <div>
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-xs font-bold text-emerald-300">Imagem 2D (Fundo)</label>
                  <div className="flex gap-3">
                    <button onClick={() => setShowAIPrompt(!showAIPrompt)} className="text-xs text-purple-400 hover:underline flex items-center gap-1"><Sparkles className="w-3 h-3"/> Gerar IA</button>
                    <button onClick={() => openMediaLibrary('image')} className="text-xs text-amber-400 hover:underline flex items-center gap-1"><FolderOpen className="w-3 h-3"/> Biblioteca</button>
                  </div>
                </div>
                
                {showAIPrompt && (
                  <div className="bg-[#02110c]/80 p-3 rounded-lg border border-purple-500/30 mb-3">
                    <label className="block text-xs text-purple-300 mb-1">Prompt da IA</label>
                    <textarea rows={2} value={generationPrompt} onChange={e => setGenerationPrompt(e.target.value)} className="w-full bg-black/50 border border-purple-500/30 rounded-lg px-3 py-2 text-white outline-none mb-2 text-sm" placeholder="Ex: Um robô amarelo amigável..." />
                    <div className="flex gap-2">
                      <button onClick={generateImageAI} disabled={generatingAI} className="flex-1 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-50">
                        {generatingAI ? "Gerando..." : "Gerar Imagem"}
                      </button>
                      <button onClick={generateStoryContentAI} disabled={generatingAI} className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-50">
                        {generatingAI ? "Gerando..." : "Gerar Texto"}
                      </button>
                    </div>
                  </div>
                )}

                <input type="text" 
                       value={editingPage.image || ''} 
                       onChange={e => setEditingPage({...editingPage, image: e.target.value})}
                       className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-4 py-2 text-white mb-2" placeholder="URL da imagem..." />
                {editingPage.image && <img src={editingPage.image} className="h-24 rounded-lg object-cover" />}
              </div>

              {(editingPage.model_src || editingPage.ios_src) && (
                <div className="bg-black/40 p-4 rounded-xl border border-emerald-900/50 mt-2">
                  <label className="block text-xs font-bold text-emerald-400 mb-2 flex items-center gap-1">
                    <Eye className="w-3 h-3" /> Pré-visualização 3D
                  </label>
                  <div className="h-48 rounded-lg overflow-hidden bg-black/20">
                    <ModelViewerDemo src={editingPage.model_src || ''} iosSrc={editingPage.ios_src || ''} />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-emerald-300 mb-1">Texto (Use {'{name}'} para o avatar)</label>
                <textarea rows={4}
                       value={editingPage.text_content || ''} 
                       onChange={e => setEditingPage({...editingPage, text_content: e.target.value})}
                       className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-4 py-2 text-white outline-none focus:border-amber-400" />
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-300 mb-1">Voz do Narrador (IA)</label>
                <select 
                  value={editingPage.voice_name || 'Zephyr'}
                  onChange={e => setEditingPage({...editingPage, voice_name: e.target.value})}
                  className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-4 py-2 text-white"
                >
                  <option value="Zephyr">Zephyr (Feminino/Calmo)</option>
                  <option value="Aoede">Aoede (Feminino/Dramático)</option>
                  <option value="Puck">Puck (Masculino/Alegre)</option>
                  <option value="Charon">Charon (Masculino/Profundo)</option>
                  <option value="Kore">Kore (Feminino/Jovem)</option>
                  <option value="Fenrir">Fenrir (Masculino/Grave)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-end mb-1">
                    <label className="block text-xs font-bold text-emerald-300"><Box className="w-3 h-3 inline mr-1"/> Modelo GLB (Android/Web)</label>
                    <button onClick={() => openMediaLibrary('model_src')} className="text-xs text-amber-400 hover:underline"><FolderOpen className="w-3 h-3 inline"/></button>
                  </div>
                  <input type="text" 
                         value={editingPage.model_src || ''} 
                         onChange={e => setEditingPage({...editingPage, model_src: e.target.value})}
                         className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-4 py-2 text-white text-sm" placeholder="URL .glb" />
                </div>
                <div>
                  <div className="flex justify-between items-end mb-1">
                    <label className="block text-xs font-bold text-emerald-300"><Box className="w-3 h-3 inline mr-1"/> Modelo USDZ (iOS)</label>
                    <button onClick={() => openMediaLibrary('ios_src')} className="text-xs text-amber-400 hover:underline"><FolderOpen className="w-3 h-3 inline"/></button>
                  </div>
                  <input type="text" 
                         value={editingPage.ios_src || ''} 
                         onChange={e => setEditingPage({...editingPage, ios_src: e.target.value})}
                         className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-4 py-2 text-white text-sm" placeholder="URL .usdz" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-emerald-300 mb-1">Tema Ambiental</label>
                  <select 
                    value={editingPage.ambient_theme || 'none'}
                    onChange={e => setEditingPage({...editingPage, ambient_theme: e.target.value})}
                    className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-4 py-2 text-white"
                  >
                    <option value="none">Nenhum</option>
                    <option value="birds">Pássaros/Floresta</option>
                    <option value="robot">Robô/Folhas</option>
                    <option value="magic">Magia</option>
                    <option value="night">Noite (Grilos)</option>
                  </select>
                </div>
                
                <div className="flex items-center gap-2 pt-6">
                  <input type="checkbox" id="isFinale" checked={!!editingPage.is_finale}
                         onChange={e => setEditingPage({...editingPage, is_finale: e.target.checked})} />
                  <label htmlFor="isFinale" className="text-sm font-bold text-amber-400">É a página final? (Múltiplos heróis)</label>
                </div>
              </div>

              {/* Choices Management */}
              <div className="bg-black/40 p-4 rounded-xl border border-purple-900/50 mt-2">
                <label className="block text-xs font-bold text-purple-400 mb-2">Opções de Caminho</label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input type="text" value={newChoiceLabel} onChange={e => setNewChoiceLabel(e.target.value)} placeholder="Rótulo da escolha (Ex: Ir para o rio)" className="flex-1 bg-black/50 border border-emerald-500/30 rounded-lg px-3 py-1.5 text-white text-sm outline-none" />
                    <select value={newChoiceNextPage} onChange={e => setNewChoiceNextPage(e.target.value)} className="bg-black/50 border border-emerald-500/30 rounded-lg px-2 py-1.5 text-white text-sm outline-none w-24">
                        <option value="">Destino</option>
                        {pages.filter(p => p.id !== editingPage.id).map(p => <option key={p.id} value={p.id}>Página {p.page_number}</option>)}
                    </select>
                    <button onClick={addChoice} className="px-3 py-1.5 bg-emerald-600 rounded-lg text-xs font-bold text-white">Adicionar</button>
                  </div>
                  {choices.map(c => (
                    <div key={c.id} className="flex justify-between items-center bg-black/50 px-3 py-1 rounded-lg">
                      <span className="text-white text-xs">{c.label} -&gt; Pág {pages.find(p=>p.id === c.next_page_id)?.page_number}</span>
                      <button onClick={() => deleteChoice(c.id)} className="text-red-400 hover:text-red-300"><Trash2 className="w-3 h-3"/></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quiz Management */}
              <div className="bg-black/40 p-4 rounded-xl border border-amber-900/50 mt-2">
                <label className="block text-xs font-bold text-amber-400 mb-2">Quiz desta Cena</label>
                <div className="space-y-2">
                  <div className="flex flex-col gap-2">
                    <input type="text" value={newQuizData.question} onChange={e => setNewQuizData({...newQuizData, question: e.target.value})} placeholder="Pergunta..." className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-3 py-1.5 text-white text-sm outline-none" />
                    <input type="text" value={newQuizData.correct_answer} onChange={e => setNewQuizData({...newQuizData, correct_answer: e.target.value})} placeholder="Resposta correta..." className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-3 py-1.5 text-white text-sm outline-none" />
                    <input type="text" value={newQuizData.options} onChange={e => setNewQuizData({...newQuizData, options: e.target.value})} placeholder="Opções (separadas por vírgula)..." className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-3 py-1.5 text-white text-sm outline-none" />
                    <button onClick={async () => {
                       const res = await fetch(`/api/pages/${editingPage.id}/quiz`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(newQuizData)
                       });
                       if(res.ok) { fetchQuiz(); setNewQuizData({ question: "", correct_answer: "", options: "" }); }
                    }} className="px-3 py-1.5 bg-amber-600 rounded-lg text-xs font-bold text-white">Adicionar Quiz</button>
                  </div>
                  {quiz.map(q => (
                    <div key={q.id} className="flex justify-between items-center bg-black/50 px-3 py-1 rounded-lg">
                      <span className="text-white text-xs truncate" title={q.question}>{q.question}</span>
                      <button onClick={async () => { await fetch(`/api/quiz/${q.id}`, { method: 'DELETE' }); fetchQuiz(); }} className="text-red-400 hover:text-red-300"><Trash2 className="w-3 h-3"/></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Curiosity Management */}
              <div className="bg-black/40 p-4 rounded-xl border border-blue-900/50 mt-2">
                <label className="block text-xs font-bold text-blue-400 mb-2">Curiosidade desta Cena</label>
                <div className="space-y-2">
                  <div className="flex flex-col gap-2">
                    <textarea value={newCuriosityContent} onChange={e => setNewCuriosityContent(e.target.value)} placeholder="Curiosidade..." className="w-full bg-black/50 border border-emerald-500/30 rounded-lg px-3 py-1.5 text-white text-sm outline-none" />
                    <button onClick={async () => {
                       const res = await fetch(`/api/pages/${editingPage.id}/curiosity`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ content: newCuriosityContent })
                       });
                       if(res.ok) { fetchCuriosity(); setNewCuriosityContent(""); }
                    }} className="px-3 py-1.5 bg-blue-600 rounded-lg text-xs font-bold text-white">Adicionar Curiosidade</button>
                  </div>
                  {curiosity.map(c => (
                    <div key={c.id} className="flex justify-between items-center bg-black/50 px-3 py-1 rounded-lg">
                      <span className="text-white text-xs truncate" title={c.content}>{c.content}</span>
                      <button onClick={async () => { await fetch(`/api/curiosity/${c.id}`, { method: 'DELETE' }); fetchCuriosity(); }} className="text-red-400 hover:text-red-300"><Trash2 className="w-3 h-3"/></button>
                    </div>
                  ))}
                </div>
              </div>

              <button 
                onClick={savePage}
                className="mt-4 flex items-center justify-center gap-2 w-full py-4 bg-amber-500 rounded-xl text-black font-bold hover:bg-amber-400 transition-colors"
              >
                <Save className="w-5 h-5" /> Salvar Cena
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-white/20">
               <ImageIcon className="w-16 h-16 mb-4 opacity-20" />
               <p>Selecione uma cena para editar ou crie uma nova.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
