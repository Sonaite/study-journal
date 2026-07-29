import React from 'react';
import { useApp } from '../context/AppContext';
import { useEvolution } from '../hooks/useEvolution';
import ProgressBar from '../components/ProgressBar';
import { FiAward, FiZap, FiClock, FiCheckCircle } from 'react-icons/fi';

export default function Dashboard() {
  const { user, metas } = useApp();
  const stats = useEvolution();

  // --- NOVOS CÁLCULOS DE METAS ---
  const totalMetas = metas.length;
  
  // Conta como concluída se o valor atual for maior ou igual ao total
  const metasConcluidas = metas.filter(m => Number(m.valorTotal) > 0 && Number(m.valorAtual) >= Number(m.valorTotal)).length;
  
  // Calcula a porcentagem geral de conclusão do usuário
  const pctMetasConcluidas = totalMetas > 0 ? Math.round((metasConcluidas / totalMetas) * 100) : 0;
  
  // Filtra apenas as metas que ainda não foram concluídas para aparecerem na lista
  const metasAtivas = metas.filter(m => Number(m.valorTotal) > 0 && Number(m.valorAtual) < Number(m.valorTotal));

  return (
    <div className="fade-in space-y-6 p-6">
      {/* Mensagem de Boas-vindas e Alertas de Feedback */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft">
        <div>
          <h1 className="text-2xl font-bold">Olá, {user?.nome || 'Estudante'}! 👋</h1>
          <p className="text-gray-500 dark:text-gray-400">Pronto para bater as metas de hoje?</p>
        </div>
        
        {/* 🔥 Alerta de Sequência */}
        {stats.maiorStreakHabito > 0 && (
          <div className="mt-4 md:mt-0 flex items-center gap-2 bg-orange-50 dark:bg-orange-950/30 text-feedback-warning p-3 rounded-xl border border-orange-200 dark:border-orange-900/50">
            <FiZap className="text-2xl animate-bounce" />
            <span className="font-bold">🔥 Você está há {stats.maiorStreakHabito} dias mantendo seus hábitos!</span>
          </div>
        )}
      </div>

      {/* Grid de Cards Superiores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Média Horas/Dia</p>
            <h3 className="text-3xl font-bold mt-1">{stats.mediaHorasDiarias}h</h3>
          </div>
          <div className="p-4 bg-blue-50 dark:bg-blue-950/50 text-brand-lightBlue rounded-2xl"><FiClock size={24} /></div>
        </div>

        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Cumprimento de Metas</p>
            {/* Agora usa a variável recém calculada aqui na tela */}
            <h3 className="text-3xl font-bold mt-1">{pctMetasConcluidas}%</h3>
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-950/50 text-feedback-success rounded-2xl"><FiCheckCircle size={24} /></div>
        </div>

        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Mais Estudada</p>
            <h3 className="text-xl font-bold mt-2 truncate max-w-[140px]">{stats.disciplinaMaisEstudada}</h3>
          </div>
          <div className="p-4 bg-purple-50 dark:bg-purple-950/50 text-purple-500 rounded-2xl"><FiAward size={24} /></div>
        </div>

        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Metas Concluídas</p>
            {/* Agora usa as variáveis recém calculadas aqui na tela */}
            <h3 className="text-3xl font-bold mt-1">{metasConcluidas}/{totalMetas}</h3>
          </div>
          <div className="p-4 bg-orange-50 dark:bg-orange-950/50 text-feedback-warning rounded-2xl"><FiAward size={24} /></div>
        </div>
      </div>

      {/* Seção das Metas Atuais com as Barras Customizadas */}
      <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft">
        <h2 className="text-lg font-bold mb-4">Acompanhamento das Metas Ativas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mapeia apenas as metasAtivas (não exibe as concluídas) */}
          {metasAtivas.slice(0, 4).map(meta => {
            // Calcula a porcentagem de cada meta dinamicamente
            const progressoPct = meta.valorTotal > 0 ? Math.min(100, Math.round((meta.valorAtual / meta.valorTotal) * 100)) : 0;
            
            return (
              <div key={meta.id} className="p-4 border border-gray-100 dark:border-gray-800 rounded-xl space-y-3">
                <ProgressBar titulo={meta.titulo} progresso={progressoPct} />
                
                <div className="flex justify-between items-center text-xs">
                  <span className={`px-2 py-1 rounded-full font-semibold ${
                    meta.prioridade === 'Alta' ? 'bg-red-100 text-red-600 dark:bg-red-950/40' : 'bg-blue-100 text-brand-lightBlue dark:bg-blue-950/40'
                  }`}>
                    Prioridade {meta.prioridade || 'Normal'}
                  </span>
                  
                  {/* Mostra a fração de números embaixo da barra */}
                  <span className="text-gray-400 font-medium">
                    {meta.valorAtual} / {meta.valorTotal} {meta.unidade}
                  </span>
                </div>
              </div>
            );
          })}
          
          {/* Mensagens de estado vazio mais inteligentes */}
          {metasAtivas.length === 0 && totalMetas > 0 && (
            <p className="text-feedback-success font-medium py-4">🎉 Parabéns! Você já concluiu todas as suas metas cadastradas!</p>
          )}
          {totalMetas === 0 && (
            <p className="text-gray-400 py-4">Nenhuma meta cadastrada no momento. Vá até a tela de Metas para criar uma!</p>
          )}
        </div>
      </div>
    </div>
  );
}