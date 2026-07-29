import React, { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useLocalStorage('user_profile', null);
  const [metas, setMetas] = useLocalStorage('user_metas', []);
  const [habitos, setHabitos] = useLocalStorage('user_habitos', []);
  const [historico, setHistorico] = useLocalStorage('user_historico', []);
  const [anotacoes, setAnotacoes] = useLocalStorage('user_anotacoes', []);

  // --- CRUD METAS (Atualizado para valores quantitativos automáticos) ---
  const addMeta = (meta) => setMetas([...metas, { ...meta, id: Date.now().toString() }]);
  const updateMeta = (id, updatedMeta) => setMetas(metas.map(m => m.id === id ? { ...m, ...updatedMeta } : m));
  const deleteMeta = (id) => setMetas(metas.filter(m => m.id !== id));

  // --- CRUD HÁBITOS (Atualizado para Rastreador Semanal) ---
  const addHabito = (habito) => setHabitos([
    ...habitos, 
    { ...habito, id: Date.now().toString(), diasConcluidos: [] }
  ]);
  
  const toggleHabito = (id, dataISO) => setHabitos(habitos.map(h => {
    if (h.id === id) {
      // Garante que diasConcluidos seja um array, prevenindo erros com dados antigos
      const diasAtuais = h.diasConcluidos || [];
      const jaConcluido = diasAtuais.includes(dataISO);
      
      const novosDias = jaConcluido 
        ? diasAtuais.filter(d => d !== dataISO) // Desmarca o dia
        : [...diasAtuais, dataISO];             // Marca o dia
        
      return { ...h, diasConcluidos: novosDias };
    }
    return h;
  }));
  const deleteHabito = (id) => setHabitos(habitos.filter(h => h.id !== id));

  // --- CRUD REGISTRO DIÁRIO ---
  const addRegistro = (registro) => setHistorico([...historico, { ...registro, id: Date.now().toString() }]);
  const deleteRegistro = (id) => setHistorico(historico.filter(r => r.id !== id));

  // --- CRUD DIÁRIO DE APRENDIZAGEM ---
  const addAnotacao = (anotacao) => {
    setAnotacoes([
      ...anotacoes,
      {
        ...anotacao,
        id: Date.now().toString(),
        data: new Date().toLocaleDateString('pt-BR'),
        fixada: false,
      },
    ]);
  };

  const updateAnotacao = (id, updatedAnotacao) => {
    setAnotacoes(
      anotacoes.map((a) =>
        a.id === id
          ? {
              ...a,
              ...updatedAnotacao,
              data: new Date().toLocaleDateString('pt-BR'),
            }
          : a
      )
    );
  };

  const deleteAnotacao = (id) => {
    setAnotacoes(anotacoes.filter((a) => a.id !== id));
  };

  const toggleFixarAnotacao = (id) => {
    const anotacao = anotacoes.find((a) => a.id === id);
    const totalFixadas = anotacoes.filter((a) => a.fixada).length;

    if (!anotacao?.fixada && totalFixadas >= 4) {
      alert('Você só pode fixar no máximo 4 anotações.');
      return;
    }

    setAnotacoes(
      anotacoes.map((a) =>
        a.id === id ? { ...a, fixada: !a.fixada } : a
      )
    );
  };

  // --- FUNÇÕES GERAIS ---
  const resetDados = () => {
    setMetas([]);
    setHabitos([]);
    setHistorico([]);
    setAnotacoes([]);
    setUser(null);
  };

  return (
    <AppContext.Provider value={{
      user, setUser,
      metas, addMeta, updateMeta, deleteMeta,
      habitos, addHabito, toggleHabito, deleteHabito,
      historico, addRegistro, deleteRegistro, 
      anotacoes, addAnotacao, updateAnotacao, deleteAnotacao, toggleFixarAnotacao,
      resetDados
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);