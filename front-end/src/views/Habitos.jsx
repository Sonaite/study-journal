import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext'; 
import { habitoService } from '../services/habitoService';
import { FiPlus, FiTrash2, FiCheck } from 'react-icons/fi';

export default function Habitos() {
  const { user } = useApp(); 
  const [habitos, setHabitos] = useState([]);
  const [novoHabitoNome, setNovoHabitoNome] = useState('');
  const [carregando, setCarregando] = useState(true);

  // 🗓️ GERAÇÃO DINÂMICA DOS DIAS DA SEMANA (Domingo a Sábado) - Corrigido para String Pura
  const obterUltimosDias = () => {
    const dias = [];
    const hoje = new Date();
    const diaSemanaAtual = hoje.getDay(); 
    
    const domingo = new Date(hoje);
    domingo.setDate(hoje.getDate() - diaSemanaAtual);

    const nomesDias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    for (let i = 0; i < 7; i++) {
      const dataFoco = new Date(domingo);
      dataFoco.setDate(domingo.getDate() + i);

      // 🌟 Extração manual pura do ano, mês e dia para evitar conversões automáticas de fuso horário
      const ano = dataFoco.getFullYear();
      const mes = String(dataFoco.getMonth() + 1).padStart(2, '0');
      const dia = String(dataFoco.getDate()).padStart(2, '0');
      const isoLocal = `${ano}-${mes}-${dia}`;

      dias.push({
        diaNome: nomesDias[i],
        iso: isoLocal
      });
    }
    return dias;
  };

  const ultimosDias = obterUltimosDias();

  useEffect(() => {
    if (user?.id) {
      carregarHabitos();
    }
  }, [user]);

  const carregarHabitos = async () => {
    try {
      const dados = await habitoService.listarPorUsuario(user.id);
      setHabitos(dados || []);
    } catch (error) {
      console.error("Erro ao carregar hábitos do banco:", error);
      setHabitos([]);
    } finally {
      setCarregando(false);
    }
  };

  const handleCriarHabito = async (e) => {
    e.preventDefault();
    if (!novoHabitoNome.trim()) return;

    try {
      const dadosNovoHabito = {
        nome: novoHabitoNome,
        frequencia: 'Diário', 
        usuarioId: user.id
      };
      
      const habitoSalvo = await habitoService.criar(dadosNovoHabito);
      habitoSalvo.registros = [];
      
      setHabitos([...habitos, habitoSalvo]);
      setNovoHabitoNome('');
    } catch (error) {
      alert("Erro ao criar hábito: " + error.message);
    }
  };

  // 🟢 ALTERNAR DIA: Modificado para atualizar a cor visual imediatamente na tela!
  const handleAlternarDia = async (e, habitoId, dataFormatada) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    try {
      // 🚀 1. Envia para o banco de dados
      await habitoService.alternarDia(habitoId, dataFormatada);
      
      // 🚀 2. Atualiza os dados locais imediatamente para pintar a bolinha sem depender do tempo de resposta
      setHabitos(prevHabitos => 
        prevHabitos.map(hab => {
          if (hab.id === habitoId) {
            const possuiRegistro = hab.registros?.some(reg => String(reg.data).startsWith(dataFormatada));
            
            let novosRegistros = hab.registros ? [...hab.registros] : [];
            if (possuiRegistro) {
              // Se já tinha, remove (virou cinza)
              novosRegistros = novosRegistros.filter(reg => !String(reg.data).startsWith(dataFormatada));
            } else {
              // Se não tinha, adiciona (virou verde)
              novosRegistros.push({ data: dataFormatada });
            }
            return { ...hab, registros: novosRegistros };
          }
          return hab;
        })
      );

    } catch (error) {
      alert("Erro ao atualizar o dia do hábito.");
    }
  };

  const handleExcluirHabito = async (habitoId) => {
    if (!window.confirm("Deseja realmente excluir este hábito e todo o histórico dele?")) return;

    try {
      await habitoService.excluir(habitoId);
      setHabitos(habitos.filter(h => h.id !== habitoId));
    } catch (error) {
      alert("Erro ao excluir o hábito.");
    }
  };

  if (carregando) {
    return <div className="p-6 text-gray-400">Carregando seus hábitos...</div>;
  }

  return (
    <div className="p-6 space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Rastreador de Hábitos</h1>
        <p className="text-gray-400">Mantenha a consistência preenchendo os círculos diariamente.</p>
      </div>

      <form onSubmit={handleCriarHabito} className="bg-white dark:bg-brand-cardDark p-4 rounded-custom shadow-soft flex gap-3 max-w-2xl">
        <input 
          type="text" 
          placeholder="Criar novo hábito..." 
          value={novoHabitoNome} 
          onChange={e => setNovoHabitoNome(e.target.value)} 
          className="flex-1 p-2.5 rounded-xl border dark:border-gray-700 bg-transparent text-sm dark:text-white focus:outline-none" 
        />
        <button type="submit" className="bg-brand-blue text-white px-5 rounded-xl font-semibold hover:bg-brand-lightBlue transition-colors">
          <FiPlus />
        </button>
      </form>

      <div className="bg-white dark:bg-brand-cardDark rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
                <th className="p-4 font-bold text-gray-500 w-1/3">Meus Hábitos</th>
                {ultimosDias.map(dia => (
                  <th key={dia.iso} className="p-4 text-center text-xs font-bold text-gray-400">
                    {dia.diaNome}<br/><span className="font-normal">{dia.iso.split('-')[2]}</span>
                  </th>
                ))}
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {habitos.map(hab => (
                <tr key={hab.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                  <td className="p-4">
                    <p className="font-bold text-sm text-gray-800 dark:text-gray-100">{hab.nome}</p>
                    <span className="text-xs text-brand-lightBlue">{hab.frequencia || 'Diário'}</span>
                  </td>
                  
                  {ultimosDias.map(dia => {
                    // 🌟 COMPARAÇÃO BLINDADA CONTRA FUSO HORÁRIO: Compara se o começo do texto da data bate
                    const concluido = hab.registros?.some(reg => String(reg.data).startsWith(dia.iso));
                    
                    return (
                      <td key={dia.iso} className="p-4 text-center">
                        <button 
                          type="button"
                          onClick={(e) => handleAlternarDia(e, hab.id, dia.iso)}
                          className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center transition-all ${
                            concluido 
                              ? 'bg-feedback-success text-white shadow-sm' 
                              : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-transparent'
                          }`}
                        >
                          <FiCheck size={16} className={concluido ? "opacity-100" : "opacity-0"} />
                        </button>
                      </td>
                    );
                  })}

                  <td className="p-4 text-right">
                    <button 
                      type="button"
                      onClick={() => handleExcluirHabito(hab.id)} 
                      className="text-gray-400 hover:text-feedback-danger p-2 transition-colors"
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))}
              {habitos.length === 0 && (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-gray-400 text-sm">
                    Nenhum hábito cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}