import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext'; 
import { habitoService } from '../services/habitoService';
import { FiPlus, FiTrash2, FiCheck, FiEdit } from 'react-icons/fi';

export default function Habitos() {
  const { user } = useApp(); 
  const [habitos, setHabitos] = useState([]);
  const [novoHabitoNome, setNovoHabitoNome] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [habitoEditando, setHabitoEditando] = useState(null);
  const [formEdicao, setFormEdicao] = useState({ nome: '', frequencia: '' });
  const [feedback, setFeedback] = useState(null);

  const mostrarFeedback = (texto, tipo = 'success') => {
    setFeedback({ texto, tipo });
    setTimeout(() => setFeedback(null), 3000);
  };

  // 🗓️ GERAÇÃO DINÂMICA DA JANELA DESLIZANTE (Últimos 7 dias a partir de hoje)
  const obterUltimosDias = () => {
    const dias = [];
    const nomesDias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    for (let i = 6; i >= 0; i--) {
      const dataFoco = new Date();
      dataFoco.setDate(dataFoco.getDate() - i);

      const ano = dataFoco.getFullYear();
      const mes = String(dataFoco.getMonth() + 1).padStart(2, '0');
      const dia = String(dataFoco.getDate()).padStart(2, '0');
      const isoLocal = `${ano}-${mes}-${dia}`;

      dias.push({
        diaNome: nomesDias[dataFoco.getDay()],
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

    // Validação para evitar duplicatas com o mesmo nome
    const jaExiste = habitos.some(h => h.nome.toLowerCase() === novoHabitoNome.trim().toLowerCase());
    if (jaExiste) {
      alert("Você já tem um hábito com esse nome! Continue usando o que já está na lista.");
      return;
    }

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

  const handleAlternarDia = async (e, habitoId, dataFormatada) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    try {
      await habitoService.alternarDia(habitoId, dataFormatada);
      
      setHabitos(prevHabitos => 
        prevHabitos.map(hab => {
          if (hab.id === habitoId) {
            const possuiRegistro = hab.registros?.some(reg => String(reg.data).startsWith(dataFormatada));
            
            let novosRegistros = hab.registros ? [...hab.registros] : [];
            if (possuiRegistro) {
              novosRegistros = novosRegistros.filter(reg => !String(reg.data).startsWith(dataFormatada));
            } else {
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

  const iniciarEdicao = (habito) => {
    setHabitoEditando(habito);
    setFormEdicao({
      nome: habito.nome || '',
      frequencia: habito.frequencia === 'Semanal' ? 'Semanal' : 'Diário'
    });
  };

  const handleSalvarEdicao = async (e) => {
    e.preventDefault();
    const nome = formEdicao.nome.trim();
    const frequencia = formEdicao.frequencia.trim();

    if (!nome || !frequencia) {
      mostrarFeedback('Preencha o nome e a frequência do hábito.', 'danger');
      return;
    }

    const nomeDuplicado = habitos.some(habito =>
      habito.id !== habitoEditando.id
      && habito.nome.trim().toLowerCase() === nome.toLowerCase()
    );
    if (nomeDuplicado) {
      mostrarFeedback('Você já possui um hábito com esse nome.', 'danger');
      return;
    }

    try {
      await habitoService.editar(habitoEditando.id, { nome, frequencia });
      setHabitos(habitosAtuais => habitosAtuais.map(habito =>
        habito.id === habitoEditando.id ? { ...habito, nome, frequencia } : habito
      ));
      setHabitoEditando(null);
      mostrarFeedback('Hábito atualizado com sucesso!', 'success');
    } catch (error) {
      mostrarFeedback(`Erro ao atualizar hábito: ${error.message}`, 'danger');
    }
  };

  if (carregando) {
    return <div className="p-6 text-gray-400">Carregando seus hábitos...</div>;
  }

  return (
    <div className="p-6 space-y-6 fade-in">
      {feedback && (
        <div
          role="status"
          className={`fixed top-6 right-6 z-[100] rounded-xl px-5 py-3 text-sm font-semibold shadow-lg ${
            feedback.tipo === 'success'
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
              : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
          }`}
        >
          {feedback.texto}
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-3 opacity-70 hover:opacity-100"
            aria-label="Fechar mensagem"
          >
            ×
          </button>
        </div>
      )}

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
                      onClick={() => iniciarEdicao(hab)}
                      className="text-gray-400 hover:text-brand-lightBlue p-2 transition-colors"
                      aria-label={`Editar hábito ${hab.nome}`}
                    >
                      <FiEdit />
                    </button>
                    <button 
                      type="button"
                      onClick={() => handleExcluirHabito(hab.id)} 
                      className="text-gray-400 hover:text-feedback-danger p-2 transition-colors"
                      aria-label={`Excluir hábito ${hab.nome}`}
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

      {habitoEditando && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 fade-in">
          <form
            onSubmit={handleSalvarEdicao}
            className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-md space-y-4 animate-in zoom-in-95"
          >
            <h2 className="text-xl font-bold dark:text-white">Editar Hábito</h2>
            <div>
              <label htmlFor="habito-nome" className="text-xs text-gray-400 font-semibold mb-1 block">Nome</label>
              <input
                id="habito-nome"
                type="text"
                required
                maxLength={100}
                value={formEdicao.nome}
                onChange={e => setFormEdicao({ ...formEdicao, nome: e.target.value })}
                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="habito-frequencia" className="text-xs text-gray-400 font-semibold mb-1 block">Frequência</label>
              <select
                id="habito-frequencia"
                required
                value={formEdicao.frequencia}
                onChange={e => setFormEdicao({ ...formEdicao, frequencia: e.target.value })}
                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none dark:text-white"
              >
                <option value="Diário">Diário</option>
                <option value="Semanal">Semanal</option>
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setHabitoEditando(null)}
                className="px-4 py-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-brand-blue hover:bg-brand-lightBlue text-white font-medium transition-all"
              >
                Salvar alterações
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}