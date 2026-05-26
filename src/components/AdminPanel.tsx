import { useState, useEffect } from 'react';

export function AdminPanel() {
  const [products, setProducts] = useState<any[]>([]);
  const [mappings, setMappings] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/admin/commercial-products', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } })
      .then(r => r.json())
      .then(data => setProducts(Array.isArray(data) ? data : []));
    fetch('/api/admin/external-product-mappings', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } })
      .then(r => r.json())
      .then(data => setMappings(Array.isArray(data) ? data : []));
  }, []);

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-bold mb-6">Painel Administrativo</h1>
      
      <section className="mb-10">
        <h2 className="text-xl font-bold mb-4">Produtos Comerciais</h2>
        <div className="bg-neutral-800 p-4 rounded">
          {products.map(p => <div key={p.id}>{p.name} ({p.product_type})</div>)}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Mapeamentos (Hotmart/Kiwify)</h2>
        <div className="bg-neutral-800 p-4 rounded">
          {mappings.map(m => <div key={m.id}>{m.provider}: {m.external_product_name} → {m.commercial_product_id}</div>)}
        </div>
      </section>
    </div>
  );
}
