import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { metaService } from '../services/metaService';
import { estudoService } from '../services/estudoService'; 
import ProgressBar from '../components/ProgressBar';
import { FiAward, FiClock, FiCheckCircle, FiLoader } from 'react-icons/fi';

export default function Dashboard() {
  const { user } = useApp();
  const location = useLocation();
  
  // Estados para as Metas
  const [metasDoBanco, setMetasDoBanco] = useState([]);
  
  // Estados para os Estudos
  const [mediaHorasDiarias, setMediaHorasDiarias] = useState(0);
  const [disciplinaMaisEstudada, setDisciplinaMaisEstudada] = useState('Nenhuma');
  
  // Controle de carregamento
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let isMounted = true; 

    const buscarDadosDoPainel = async () => {
      if (!user?.id) {
        if (isMounted) setCarregando(false);
        return;
      }

      try {
        if (isMounted) setCarregando(true);
        
        const [respostaMetas, respostaEstudos] = await Promise.all([
          metaService.listarPorUsuario(user.id),
          estudoService.listarPorUsuario(user.id)
        ]);
        
        if (!isMounted) return;

        // --- 1. PROCESSAR METAS ---
        const dadosMetas = respostaMetas?.data !== undefined ? respostaMetas.data : respostaMetas;
        if (Array.isArray(dadosMetas)) {
          setMetasDoBanco(dadosMetas);
        } else {
          setMetasDoBanco([]);
        }

        // --- 2. PROCESSAR ESTUDOS (Média e Mais Estudada) ---
        const registros = Array.isArray(respostaEstudos?.data !== undefined ? respostaEstudos.data : respostaEstudos) 
          ? (respostaEstudos.data || respostaEstudos) 
          : [];

        if (registros.length > 0) {
          let horasTotais = 0;
          const mapaDisciplinas = {};
          const diasUnicos = new Set();

          registros.forEach(reg => {
            const horas = (Number(reg.tempoEstudado) || 0) / 3600;
            const nome = reg.disciplinaNome || 'Outros';
            
            horasTotais += horas;
            
            if (reg.data) {
              diasUnicos.add(reg.data);
            }

            if (!mapaDisciplinas[nome]) mapaDisciplinas[nome] = 0;
            mapaDisciplinas[nome] += horas;
          });

          // 🌟 Mantemos o número com precisão total no estado em vez de cortar com toFixed()
          const totalDias = diasUnicos.size > 0 ? diasUnicos.size : 1;
          setMediaHorasDiarias(horasTotais / totalDias);

          let materiaTop = 'Nenhuma';
          let maxHoras = -1;
          for (const [materia, horas] of Object.entries(mapaDisciplinas)) {
            if (horas > maxHoras) {
              maxHoras = horas;
              materiaTop = materia;
            }
          }
          setDisciplinaMaisEstudada(materiaTop);
        } else {
          setMediaHorasDiarias(0);
          setDisciplinaMaisEstudada('Nenhuma');
        }

      } catch (error) {
        console.error("Dashboard: Erro ao buscar dados do painel:", error);
        if (isMounted) {
          setMetasDoBanco([]);
          setMediaHorasDiarias(0);
          setDisciplinaMaisEstudada('Nenhuma');
        }
      } finally {
        if (isMounted) setCarregando(false);
      }
    };

    buscarDadosDoPainel();
    
    return () => {
      isMounted = false; 
    };
  }, [user?.id, location.pathname]); 

  // --- CÁLCULO DAS ESTATÍSTICAS DAS METAS ---
  const totalMetas = metasDoBanco.length;

  const metasConcluidas = metasDoBanco.filter(m => {
    const jaRealizado = parseFloat(m.jaRealizado) || 0;
    const metaTotal = parseFloat(m.metaTotal) || 0;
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

  // 🌟 MÁGICA AQUI: Função que traduz o decimal da média diária para texto legível
  const formatarTempoLegivel = (valorDecimal) => {
    const tempoNum = Number(valorDecimal) || 0;
    if (tempoNum === 0) return '0h';

    const totalMinutos = Math.round(tempoNum * 60);
    if (totalMinutos < 60) return `${totalMinutos}m`;
    
    const h = Math.floor(totalMinutos / 60);
    const m = totalMinutos % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <div className="fade-in space-y-6 p-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold">Olá, {user?.nome || 'Estudante'}! 👋</h1>
          <p className="text-gray-500 dark:text-gray-400">Pronto para bater as metas de hoje?</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Média Horas/Dia</p>
            {/* 🌟 Aplicando a formatação no display */}
            <h3 className="text-3xl font-bold mt-1">
              {carregando ? '...' : formatarTempoLegivel(mediaHorasDiarias)}
            </h3>
          </div>
          <div className="p-4 bg-blue-50 dark:bg-blue-950/50 text-brand-lightBlue rounded-2xl"><FiClock size={24} /></div>
        </div>

        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Cumprimento</p>
            <h3 className="text-3xl font-bold mt-1 text-feedback-success">
              {carregando ? '...' : `${pctMetasConcluidas}%`}
            </h3>
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-950/50 text-feedback-success rounded-2xl"><FiCheckCircle size={24} /></div>
        </div>

        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Mais Estudada</p>
            <h3 className="text-xl font-bold mt-2 truncate max-w-[140px]">
              {carregando ? '...' : disciplinaMaisEstudada}
            </h3>
          </div>
          <div className="p-4 bg-purple-50 dark:bg-purple-950/50 text-purple-500 rounded-2xl"><FiAward size={24} /></div>
        </div>

        <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-medium">Metas Concluídas</p>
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
             <FiLoader className="animate-spin" /> Carregando métricas do painel...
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