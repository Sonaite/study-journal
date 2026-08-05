import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useEvolution } from '../hooks/useEvolution';
import { metaService } from '../services/metaService';
import ProgressBar from '../components/ProgressBar';
// 🌟 Dica: adicionei o FiLoader para dar um feedback visual legal enquanto carrega
import { FiAward, FiZap, FiClock, FiCheckCircle, FiLoader } from 'react-icons/fi';

export default function Dashboard() {
  const { user } = useApp();
  const stats = useEvolution();
  const location = useLocation();
  
  const [metasDoBanco, setMetasDoBanco] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let isMounted = true; // 🌟 Evita que o React tente atualizar a tela se você já tiver saído dela

    const buscarMetasDoPainel = async () => {
      // Se não tem usuário ainda, tira do loading e espera
      if (!user?.id) {
        if (isMounted) setCarregando(false);
        return;
      }

      try {
        if (isMounted) setCarregando(true);
        const resposta = await metaService.listarPorUsuario(user.id);
        
        // Se o usuário mudou de tela antes da API responder, abortamos aqui
        if (!isMounted) return;

        const dados = resposta?.data !== undefined ? resposta.data : resposta;
        
        if (Array.isArray(dados)) {
          setMetasDoBanco(dados);
        } else {
          setMetasDoBanco([]);
        }
      } catch (error) {
        console.error("Dashboard: Erro ao buscar metas:", error);
        if (isMounted) setMetasDoBanco([]);
      } finally {
        if (isMounted) setCarregando(false);
      }
    };

    buscarMetasDoPainel();
    
    return () => {
      isMounted = false; // 🌟 "Limpa" o componente ao desmontar
    };
  }, [user?.id, location.pathname]); 

  // --- CÁLCULO DAS ESTATÍSTICAS DO PAINEL ---
  const totalMetas = metasDoBanco.length;

  const metasConcluidas = metasDoBanco.filter(m => {
    // Usamos parseFloat para garantir que strings do banco virem números corretamente
    const jaRealizado = parseFloat(m.jaRealizado) || 0;
    const metaTotal = parseFloat(m.metaTotal) || 0;
    
    // 🌟 Verifica se concluida vem como booleano puro, texto ou número
    const isConcluida = m.concluida === true || m.concluida === 'true' || m.concluida === 1;
    
    return isConcluida || (metaTotal > 0 && jaRealizado >= metaTotal);
  }).length;

  const pctMetasConcluidas = totalMetas > 0 ? Math.round((metasConcluidas / totalMetas) * 100) : 0;

  const metasAtivas = metasDoBanco.filter(m => {
    const jaRealizado = parseFloat(m.jaRealizado) || 0;
    const metaTotal = parseFloat(m.metaTotal) || 0;
    const isConcluida = m.concluida === true || m.concluida === 'true' || m.concluida === 1;
    
    return !isConcluida && (metaTotal === 0 || jaRealizado < metaTotal);
  });

  return (
    <div className="fade-in space-y-6 p-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold">Olá, {user?.nome || 'Estudante'}! 👋</h1>
          <p className="text-gray-500 dark:text-gray-400">Pronto para bater as metas de hoje?</p>
        </div>
        
        {stats.maiorStreakHabito > 0 && (
          <div className="mt-4 md:mt-0 flex items-center gap-2 bg-orange-50 dark:bg-orange-950/30 text-feedback-warning p-3 rounded-xl border border-orange-200 dark:border-orange-900/50">
            <FiZap className="text-2xl animate-bounce" />
            <span className="font-bold">🔥 Você está há {stats.maiorStreakHabito} dias mantendo seus hábitos!</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Média Horas/Dia</p>
            <h3 className="text-3xl font-bold mt-1">{stats.mediaHorasDiarias || 0}h</h3>
          </div>
          <div className="p-4 bg-blue-50 dark:bg-blue-950/50 text-brand-lightBlue rounded-2xl"><FiClock size={24} /></div>
        </div>

        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Cumprimento</p>
            {/* 🌟 Mostra '...' enquanto está carregando para evitar piscar um '0%' errado */}
            <h3 className="text-3xl font-bold mt-1 text-feedback-success">
              {carregando ? '...' : `${pctMetasConcluidas}%`}
            </h3>
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-950/50 text-feedback-success rounded-2xl"><FiCheckCircle size={24} /></div>
        </div>

        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Mais Estudada</p>
            <h3 className="text-xl font-bold mt-2 truncate max-w-[140px]">{stats.disciplinaMaisEstudada || 'Nenhuma'}</h3>
          </div>
          <div className="p-4 bg-purple-50 dark:bg-purple-950/50 text-purple-500 rounded-2xl"><FiAward size={24} /></div>
        </div>

        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Metas Concluídas</p>
            {/* 🌟 Aqui também mostramos reticências enquanto processa a API */}
            <h3 className="text-3xl font-bold mt-1 text-brand-blue dark:text-blue-400">
              {carregando ? '...' : `${metasConcluidas} / ${totalMetas}`}
            </h3>
          </div>
          <div className="p-4 bg-orange-50 dark:bg-orange-950/50 text-feedback-warning rounded-2xl"><FiAward size={24} /></div>
        </div>
      </div>

      <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800">
        <h2 className="text-lg font-bold mb-4">Suas Missões Atuais</h2>
        
        {carregando ? (
          <p className="text-gray-400 py-4 text-sm animate-pulse flex items-center gap-2">
             <FiLoader className="animate-spin" /> Carregando métricas das metas...
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {metasAtivas.slice(0, 4).map(meta => {
              const jaRealizado = parseFloat(meta.jaRealizado) || 0;
              const metaTotal = parseFloat(meta.metaTotal) || 1;
              const progressoPct = Math.min(100, Math.round((jaRealizado / Math.max(metaTotal, 1)) * 100));
              
              return (
                <div key={meta.id} className="p-4 border border-gray-100 dark:border-gray-800 rounded-xl space-y-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                  <ProgressBar titulo={String(meta.nome || 'Sem nome')} progresso={progressoPct} />
                  
                  <div className="flex justify-between items-center text-xs">
                    <span className="px-2.5 py-1 rounded-full font-bold bg-blue-50 text-brand-lightBlue dark:bg-blue-950/40 uppercase tracking-wider text-[10px]">
                      Em Andamento
                    </span>
                    
                    <span className="text-gray-400 font-bold">
                      {jaRealizado} / {metaTotal} {String(meta.unidade || '')}
                    </span>
                  </div>
                </div>
              );
            })}
            
            {metasAtivas.length === 0 && totalMetas > 0 && (
              <p className="text-feedback-success font-bold py-4 col-span-full">
                🎉 Parabéns! Você já concluiu todas as suas {totalMetas} meta(s) cadastrada(s)!
              </p>
            )}
            
            {totalMetas === 0 && (
              <p className="text-gray-400 font-medium py-4 col-span-full">
                Nenhuma meta cadastrada no momento. Vá até a tela de Metas para criar a primeira!
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}