import React, { createContext, useContext, useState, useEffect } from 'react';

type RpgState = {
  narrativaText: string;
  audioUrl: string;
  voiceName: string;
  personagemAnimacao: string;
  cenarioEstado: string;
  opcoesRPG: { id: string; texto: string }[];
};

const RpgContext = createContext<{
  state: RpgState | null;
  makeChoice: (choiceId: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  isPlayingAudio: boolean;
  setIsPlayingAudio: (playing: boolean) => void;
}>({
  state: null,
  makeChoice: async () => {},
  isLoading: false,
  error: null,
  isPlayingAudio: false,
  setIsPlayingAudio: () => {},
});

export function RpgProvider({ storyId, currentPage, user, children }: { storyId: string, currentPage: number, user: any, children: React.ReactNode }) {
  const [state, setState] = useState<RpgState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Automatically start story when user is available
  useEffect(() => {
    if (user) {
        makeChoice('Iniciar');
    }
  }, [user]);

  const makeChoice = async (childChoice: string) => {
    console.log("makeChoice called", { childChoice, storyId, currentPage });
    setIsLoading(true);
    setError(null);
    try {
      const token = user ? await user.getIdToken() : '';
      console.log("Token obtained", !!token);
      const response = await fetch('/api/story/next-step', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ storyId, currentPage, childChoice }),
      });
      console.log("Response status", response.status);
      if (!response.ok) {
        const errText = await response.text();
        console.error("Fetch failed", errText);
        throw new Error(`Failed to fetch next step: ${response.status} - ${errText}`);
      }
      const data = await response.json();
      console.log("Data received", data);
      setState(data);
    } catch (e: any) {
      console.error("Catch block:", e);
      const message = (e instanceof Error) ? e.message : String(e);
      setError(`Ops! A aventura falhou ao carregar: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <RpgContext.Provider value={{ state, makeChoice, isLoading, error, isPlayingAudio, setIsPlayingAudio }}>
      {children}
    </RpgContext.Provider>
  );
}

export const useRpg = () => useContext(RpgContext);
