import { useApp } from '../context/AppContext';

export function useConquistas() {
  const { historico, habitos } = useApp();

  // 1. Cálculos de métricas do histórico
  const totalHoras = historico.reduce((sum, item) => sum + Number(item.tempoEstudado || 0), 0);
  const totalSessoes = historico.length;
  
  // Encontra a maior quantidade de horas em um único dia
  const maxHorasNumDia = historico.reduce((max, item) => 
    Number(item.tempoEstudado) > max ? Number(item.tempoEstudado) : max, 0
  );

  // 2. Cálculos de métricas de hábitos (maior streak ativo)
  const maxStreak = habitos.reduce((max, item) => 
    (item.streak || 0) > max ? item.streak : max, 0
  );

  // 3. Lista de medalhas com suas regras de validação
  const medalhas = [
    {
      id: 'primeiro_passo',
      titulo: 'Primeiro Passo',
      descricao: 'Registrou sua primeira sessão de estudos no sistema.',
      icone: '🌱',
      desbloqueada: totalSessoes >= 1,
      progresso: totalSessoes >= 1 ? 100 : 0,
      metaTexto: '1 sessão'
    },
    {
      id: 'maratonista',
      titulo: 'Maratonista de Estudos',
      descricao: 'Estudou por mais de 4 horas em um único dia.',
      icone: '🏃‍♂️',
      desbloqueada: maxHorasNumDia >= 4,
      progresso: Math.min(100, Math.round((maxHorasNumDia / 4) * 100)),
      metaTexto: '4h seguidas'
    },
    {
      id: 'foco_de_ferro',
      titulo: 'Foco de Ferro',
      descricao: 'Acumulou um total de 20 horas de conhecimento.',
      icone: '🧠',
      desbloqueada: totalHoras >= 20,
      progresso: Math.min(100, Math.round((totalHoras / 20) * 100)),
      metaTexto: `${totalHoras.toFixed(1)}h / 20h`
    },
    {
      id: 'disciplina_inabalavel',
      titulo: 'Disciplina Inabalável',
      descricao: 'Manteve um streak de 7 dias em qualquer hábito.',
      icone: '🔥',
      desbloqueada: maxStreak >= 7,
      progresso: Math.min(100, Math.round((maxStreak / 7) * 100)),
      metaTexto: `${maxStreak}d / 7d`
    },
    {
      id: 'mestre_geral',
      titulo: 'Mestre do Conhecimento',
      descricao: 'Completou 50 sessões de estudos catalogadas.',
      icone: '👑',
      desbloqueada: totalSessoes >= 50,
      progresso: Math.min(100, Math.round((totalSessoes / 50) * 100)),
      metaTexto: `${totalSessoes} / 50 sessões`
    }
  ];

  const totalDesbloqueadas = medalhas.filter(m => m.desbloqueada).length;

  return { medalhas, totalDesbloqueadas, totalHoras, totalSessoes };
}
