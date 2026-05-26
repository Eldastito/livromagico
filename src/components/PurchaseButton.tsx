import { useState } from 'react';
import { useAuth } from './AuthProvider';
import { Login } from './Login';
import { Sparkles, Loader2 } from 'lucide-react';
import { doc, getFirestore, setDoc } from 'firebase/firestore';
import { getApp } from 'firebase/app';

export function PurchaseButton() {
  const { user } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [purchased, setPurchased] = useState(false);

  const handlePurchase = async () => {
    if (!user) {
      setShowLogin(true);
      return;
    }

    setLoading(true);
    try {
      const db = getFirestore(getApp());
      // Create an entitlement for the user
      // Note: This relies on the structure defined in firebase-blueprint.json
      const entitlementId = `${user.uid}_product_1`;
      await setDoc(doc(db, `user_entitlements/${user.uid}/entitlements/${entitlementId}`), {
        user_id: user.uid,
        product_id: 'product_1',
        granted_at: new Date().toISOString()
      });
      setPurchased(true);
    } catch (error) {
      console.error("Erro na compra:", error);
      alert("Erro ao realizar compra. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (showLogin && !user) {
    return (
      <div className="bg-neutral-900 p-6 rounded-2xl border border-white/10 shadow-xl">
        <h3 className="text-white font-bold mb-4">Faça login para continuar</h3>
        <Login />
      </div>
    );
  }

  if (purchased) {
    return (
      <div className="bg-emerald-900 text-emerald-100 px-8 py-4 rounded-full font-bold">
        Compra confirmada! Acesse a Biblioteca.
      </div>
    );
  }

  return (
    <button 
      onClick={handlePurchase}
      disabled={loading}
      className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:scale-105 text-white font-bold py-3 px-8 text-sm shadow-[0_10px_30px_rgba(234,88,12,0.3)] transition-transform rounded-full flex items-center justify-center gap-2"
    >
      {loading ? <Loader2 className="animate-spin w-5 h-5"/> : <Sparkles className="w-4 h-4"/>}
      {user ? "Finalizar Compra" : "Comprar Agora"}
    </button>
  );
}
