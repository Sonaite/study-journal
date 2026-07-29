import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function Perfil() {
  const { user, setUser } = useApp();
  const [salvo, setSalvo] = useState(false);
  const [formData, setFormData] = useState({
    nome: user?.nome || '',
    curso: user?.curso || '',
    objetivo: user?.objetivo || '',
    horasDiarias: user?.horasDiarias || 4
  });

  const handleSalvar = (e) => {
    e.preventDefault();
    setUser({ ...user, ...formData });
    setSalvo(true);
    setTimeout(() => setSalvo(false), 2500);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Meu Perfil Acadêmico</h1>
        <p className="text-gray-400">Gerencie suas informações básicas de estudante.</p>
      </div>

      {salvo && <div className="p-4 bg-green-50 text-feedback-success rounded-xl font-bold text-sm">✓ Configurações salvas no LocalStorage!</div>}

      <form onSubmit={handleSalvar} className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft space-y-4">
        <div className="flex items-center gap-4 pb-4 border-b dark:border-gray-800">
          <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" alt="Avatar" className="w-16 h-16 rounded-full object-cover" />
          <div>
            <h3 className="font-bold">{formData.nome || 'Estudante'}</h3>
            <p className="text-xs text-gray-400">Foto integrada do sistema padrão</p>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-400 uppercase">Nome Completo</label>
          <input type="text" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} className="w-full mt-1 p-2.5 rounded-xl border dark:border-gray-700 bg-transparent text-sm" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase">Curso / Foco</label>
            <input type="text" value={formData.curso} onChange={e => setFormData({...formData, curso: e.target.value})} className="w-full mt-1 p-2.5 rounded-xl border dark:border-gray-700 bg-transparent text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase">Meta de Horas Diárias</label>
            <input type="number" value={formData.horasDiarias} onChange={e => setFormData({...formData, horasDiarias: Number(e.target.value)})} className="w-full mt-1 p-2.5 rounded-xl border dark:border-gray-700 bg-transparent text-sm" />
          </div>
        </div>

        <button type="submit" className="w-full bg-brand-blue text-white py-3 rounded-xl font-bold text-sm hover:bg-brand-lightBlue transition-all">
          Atualizar Perfil
        </button>
      </form>
    </div>
  );
}