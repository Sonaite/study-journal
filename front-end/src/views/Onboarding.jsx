import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { FiCheck, FiTarget, FiRepeat, FiArrowRight, FiArrowLeft } from 'react-icons/fi';
import { authService } from '../services/authService';
import { metaService } from '../services/metaService';
import { habitoService } from '../services/habitoService';

// Rota para redirecionar após concluir o processo
const ROTA_PRINCIPAL = '/'; 

export default function Onboarding() {
  const { user, setUser } = useApp();
  const navigate = useNavigate();

  const [passo, setPasso] = useState(1);
  
  // Pergunta 1: Meta Principal
  const [objetivoSelecionado, setObjetivoSelecionado] = useState('');
  const [objetivoOutro, setObjetivoOutro] = useState('');

  // Pergunta 2: Hábito Diário
  const [habitoSelecionado, setHabitoSelecionado] = useState('');
  const [habitoOutro, setHabitoOutro] = useState('');

  const opcoesObjetivo = [
    'Aprender Programação',
    'Passar em Concurso Público',
    'Estudar para o ENEM',
    'Aprender um Idioma'
  ];

  const opcoesHabito = [
    'Estudar 1 hora por dia',
    'Resolver 10 exercícios',
    'Ler 20 páginas',
    'Revisar anotações'
  ];

  // Envia a confirmação de conclusão do onboarding para o servidor Java
  const sincronizarOnboardingNoBanco = async () => {
    if (user && user.id) {
      try {
        const usuarioAtualizado = await authService.finalizarOnboarding(user.id);
        setUser(usuarioAtualizado);
        localStorage.setItem('usuario', JSON.stringify(usuarioAtualizado));
      } catch (err) {
        console.error('Erro ao sincronizar onboarding com o servidor:', err);
      }
    }
  };

  // Executa o pulo de etapas salvando os registros padrão com campos completos
  const handlePular = async () => {
    if (passo === 1) {
      setObjetivoSelecionado('');
      setObjetivoOutro('');
      setPasso(2);
    } else {
      const metaFinal = objetivoSelecionado === 'Outro' ? objetivoOutro.trim() : objetivoSelecionado;
      try {
        // Se preencheu meta no passo 1 e pulou no passo 2
        if (metaFinal && user?.id) {
          await metaService.criar({ 
            nome: metaFinal, 
            jaRealizado: 0,
            metaTotal: 100,
            unidade: 'Horas',
            prazoFinal: null,
            usuarioId: user.id 
          });
        }
        await sincronizarOnboardingNoBanco();
        navigate(ROTA_PRINCIPAL);
      } catch (error) {
        console.error('Erro ao pular etapa:', error);
        // Mesmo se der erro ao criar meta opcional, finaliza para não travar o login
        await sincronizarOnboardingNoBanco();
        navigate(ROTA_PRINCIPAL);
      }
    }
  };

  const handleAvancarPasso1 = () => {
    const metaFinal = objetivoSelecionado === 'Outro' ? objetivoOutro.trim() : objetivoSelecionado;
    if (!metaFinal) {
      alert("Por favor, selecione ou digite seu objetivo (ou clique em 'Pular esta pergunta').");
      return;
    }
    setPasso(2);
  };

  // Salva a Meta com TODOS os campos exigidos pelo Java e o Hábito com o usuarioId correto
  const handleFinalizar = async () => {
    const metaFinal = objetivoSelecionado === 'Outro' ? objetivoOutro.trim() : objetivoSelecionado;
    const habitoFinal = habitoSelecionado === 'Outro' ? habitoOutro.trim() : habitoSelecionado;

    if (!habitoFinal) {
      alert("Por favor, selecione ou digite seu hábito (ou clique em 'Pular').");
      return;
    }

    try {
      // 1. Salva a Meta contendo a estrutura completa esperada pelo Java Controller
      if (metaFinal && user?.id) {
        await metaService.criar({ 
          nome: metaFinal, 
          jaRealizado: 0,
          metaTotal: 100,
          unidade: 'Horas',
          prazoFinal: null,
          usuarioId: user.id 
        });
      }

      // 2. Salva o Hábito padrão contendo o identificador do usuário logado
      if (user?.id) {
        await habitoService.criar({
          nome: habitoFinal,
          frequencia: 'Diário',
          usuarioId: user.id
        });
      }

      // 3. Atualiza os dados cadastrais do perfil para finalizar o onboarding
      await sincronizarOnboardingNoBanco();
      navigate(ROTA_PRINCIPAL);
    } catch (error) {
      console.error("Erro ao salvar dados no onboarding:", error);
      alert("Erro ao salvar dados no servidor: " + (error.message || "Verifique se o servidor está rodando."));
    }
  };

  return (
    <div className="min-h-screen bg-brand-bgLight dark:bg-brand-bgDark flex items-center justify-center p-4 fade-in">
      <div className="bg-white dark:bg-brand-cardDark p-8 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 w-full max-w-lg space-y-6">
        
        {/* CABEÇALHO COM BOTÃO VOLTAR E BOTÃO PULAR */}
        <div className="flex justify-between items-center h-6">
          {passo === 2 ? (
            <button 
              type="button"
              onClick={() => setPasso(1)} 
              className="flex items-center gap-1 text-sm font-bold text-gray-400 hover:text-brand-blue transition-colors"
            >
              <FiArrowLeft size={16} /> Voltar
            </button>
          ) : (
            <div />
          )}
          
          <button 
            type="button"
            onClick={handlePular}
            className="text-sm font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            {passo === 1 ? 'Pular esta pergunta ➔' : 'Pular e ir para o Painel ➔'}
          </button>
        </div>

        {/* BARRA DE PROGRESSO DOS 2 PASSOS */}
        <div className="flex items-center gap-2">
          <div className={`h-2 flex-1 rounded-full transition-all duration-300 ${passo >= 1 ? 'bg-brand-blue' : 'bg-gray-100 dark:bg-gray-800'}`} />
          <div className={`h-2 flex-1 rounded-full transition-all duration-300 ${passo >= 2 ? 'bg-brand-blue' : 'bg-gray-100 dark:bg-gray-800'}`} />
        </div>

        {/* PERGUNTA 1: META */}
        {passo === 1 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="space-y-2">
              <span className="p-3 bg-blue-50 dark:bg-blue-950/50 text-brand-blue rounded-2xl inline-block">
                <FiTarget size={24} />
              </span>
              <h2 className="text-2xl font-bold">1. Qual é o seu objetivo principal?</h2>
              <p className="text-sm text-gray-400">Criaremos sua primeira meta para acompanhar no painel.</p>
            </div>

            <div className="space-y-2">
              {opcoesObjetivo.map(op => (
                <button
                  key={op}
                  type="button"
                  onClick={() => { setObjetivoSelecionado(op); setObjetivoOutro(''); }}
                  className={`w-full text-left p-3.5 rounded-xl border text-sm font-semibold transition-all ${
                    objetivoSelecionado === op 
                      ? 'border-brand-blue bg-blue-50/50 dark:bg-blue-950/30 text-brand-blue' 
                      : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-700 dark:text-gray-200'
                  }`}
                >
                  {op}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setObjetivoSelecionado('Outro')}
                className={`w-full text-left p-3.5 rounded-xl border text-sm font-semibold transition-all ${
                  objetivoSelecionado === 'Outro' 
                    ? 'border-brand-blue bg-blue-50/50 dark:bg-blue-950/30 text-brand-blue' 
                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-700 dark:text-gray-200'
                }`}
              >
                + Outro objetivo
              </button>

              {objetivoSelecionado === 'Outro' && (
                <input
                  type="text"
                  autoFocus
                  placeholder="Digite seu objetivo..."
                  value={objetivoOutro}
                  onChange={e => setObjetivoOutro(e.target.value)}
                  className="w-full p-3 rounded-xl border border-brand-blue bg-transparent text-sm font-medium focus:outline-none dark:text-white"
                />
              )}
            </div>

            <button
              type="button"
              onClick={handleAvancarPasso1}
              className="w-full bg-brand-blue hover:bg-brand-lightBlue text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              Próximo <FiArrowRight />
            </button>
          </div>
        )}

        {/* PERGUNTA 2: HÁBITO */}
        {passo === 2 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="space-y-2">
              <span className="p-3 bg-purple-50 dark:bg-purple-950/50 text-purple-600 rounded-2xl inline-block">
                <FiRepeat size={24} />
              </span>
              <h2 className="text-2xl font-bold">2. Qual hábito diário vai te ajudar?</h2>
              <p className="text-sm text-gray-400">Pequenas ações diárias geram grandes resultados.</p>
            </div>

            <div className="space-y-2">
              {opcoesHabito.map(op => (
                <button
                  key={op}
                  type="button"
                  onClick={() => { setHabitoSelecionado(op); setHabitoOutro(''); }}
                  className={`w-full text-left p-3.5 rounded-xl border text-sm font-semibold transition-all ${
                    habitoSelecionado === op 
                      ? 'border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 text-purple-600' 
                      : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-700 dark:text-gray-200'
                  }`}
                >
                  {op}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setHabitoSelecionado('Outro')}
                className={`w-full text-left p-3.5 rounded-xl border text-sm font-semibold transition-all ${
                  habitoSelecionado === 'Outro' 
                    ? 'border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 text-purple-600' 
                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-700 dark:text-gray-200'
                }`}
              >
                + Outro hábito
              </button>

              {habitoSelecionado === 'Outro' && (
                <input
                  type="text"
                  autoFocus
                  placeholder="Digite seu hábito..."
                  value={habitoOutro}
                  onChange={e => setHabitoOutro(e.target.value)}
                  className="w-full p-3 rounded-xl border border-purple-600 bg-transparent text-sm font-medium focus:outline-none dark:text-white"
                />
              )}
            </div>

            <button
              type="button"
              onClick={handleFinalizar}
              className="w-full bg-brand-blue hover:bg-brand-lightBlue text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              Concluir e Ir para o Painel <FiCheck />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}