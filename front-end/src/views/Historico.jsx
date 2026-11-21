// src/views/Historico.jsx (ou src/pages/Historico.jsx)
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { estudoService } from '../services/estudoService';
import { 
  FiClock, FiSearch, FiTrash2, FiAlertTriangle, 
  FiCheckCircle, FiInfo, FiLoader 
} from 'react-icons/fi';

export default function Historico() {
  const { user } = useApp();
  
  // Estados para dados da API
  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');

  // Estados para Feedback Visual (Toast e Modal)
  const [toast, setToast] = useState({ show: false, texto: '', tipo: 'success' });
  const [modalExclusao, setModalExclusao] = useState({ show: false, id: null });

  useEffect(() => {
    if (user?.id) {
      carregarHistorico();
    }
  }, [user?.id]);

  // Busca os registros de estudo do usuário no backend
  const carregarHistorico = async () => {
    try {
      setCarregando(true);
      const resposta = await estudoService.listarPorUsuario(user.id);
      const dados = resposta?.data !== undefined ? resposta.data : resposta;

      if (Array.isArray(dados)) {
        // Ordena do mais recente para o mais antigo (id mais alto primeiro)
        const ordenados = [...dados].sort((a, b) => b.id - a.id);
        setHistorico(ordenados);
      } else {
        setHistorico([]);
      }
    } catch (error) {
      console.error("Erro ao carregar histórico de estudos:", error);
      mostrarFeedback("Erro ao carregar histórico de estudos.", "danger");
      setHistorico([]);
    } finally {
      setCarregando(false);
    }
  };

  // Dispara notificações flutuantes (Toast)
  const mostrarFeedback = (texto, tipo = 'success') => {
    setToast({ show: true, texto, tipo });
    setTimeout(() => setToast({ show: false, texto: '', tipo: 'success' }), 3000);
  };

  // Abre modal de confirmação de exclusão
  const solicitarExclusao = (id) => {
    setModalExclusao({ show: true, id });
  };

  // Confirma e envia requisição de exclusão para a API
  const confirmarExclusao = async () => {
    try {
      await estudoService.excluir(modalExclusao.id);
      setHistorico(prev => prev.filter(item => item.id !== modalExclusao.id));
      setModalExclusao({ show: false, id: null });
      mostrarFeedback("Registro de estudo excluído!", "danger");
    } catch (error) {
      console.error("Erro ao excluir registro:", error);
      mostrarFeedback("Erro ao excluir registro de estudo.", "danger");
      setModalExclusao({ show: false, id: null });
    }
  };

  // Tratamento seguro para formatação de data (Trata Array [YYYY, MM, DD] ou String "YYYY-MM-DD")
  const formatarDataSegura = (data) => {
    if (!data) return 'Data não informada';

    if (Array.isArray(data)) {
      const [ano, mes, dia] = data;
      if (!ano) return 'Data não informada';
      return `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${ano}`;
    }

    if (typeof data === 'string') {
      const apenasData = data.split('T')[0];
      if (apenasData.includes('-')) {
        const partes = apenasData.split('-');
        if (partes.length === 3) {
          return `${partes[2].padStart(2, '0')}/${partes[1].padStart(2, '0')}/${partes[0]}`;
        }
      }
    }

    return 'Data não informada';
  };

  // 🌟 Lendo disciplinaNome
  const historicoFiltrado = historico.filter(reg =>
    (reg.disciplinaNome || '').toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 fade-in relative">

      {/* TOAST FLUTUANTE DE FEEDBACK */}
      {toast.show && (
        <div className="fixed top-6 right-6 z-[100] animate-in slide-in-from-right-8 fade-in duration-300">
          <div className={`
            backdrop-blur-md px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-sm font-semibold tracking-wide border
            ${toast.tipo === 'success' 
              ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-700 dark:text-emerald-400' 
              : 'bg-rose-500/15 border-rose-500/20 text-rose-700 dark:text-rose-400'}
          `}>
            {toast.tipo === 'success' ? <FiCheckCircle size={18} /> : <FiInfo size={18} />}
            {toast.texto}
          </div>
        </div>
      )}

      {/* MODAL CUSTOMIZADO DE EXCLUSÃO */}
      {modalExclusao.show && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-[110] animate-in fade-in">
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-3xl shadow-2xl w-full max-w-sm border border-red-100 dark:border-red-900/30 animate-in zoom-in-95 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/50 flex items-center justify-center text-red-500 mb-4">
              <FiAlertTriangle size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Excluir registro?</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              Esta sessão de estudo será removida do seu histórico permanentemente.
            </p>
            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setModalExclusao({ show: false, id: null })}
                className="flex-1 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmarExclusao}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-colors shadow-lg shadow-red-500/30"
              >
                Sim, excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-bold">Histórico de Estudos</h1>
        <p className="text-gray-400 text-sm">Consulte todas as suas sessões anteriores catalogadas no sistema.</p>
      </div>

      {/* Barra de Pesquisa */}
      <div className="bg-white dark:bg-brand-cardDark p-4 rounded-custom shadow-soft relative flex items-center border border-gray-100 dark:border-gray-800">
        <FiSearch className="absolute left-7 text-gray-400" size={18} />
        <input 
          type="text" 
          placeholder="Pesquisar por disciplina..." 
          value={busca} 
          onChange={e => setBusca(e.target.value)} 
          className="w-full pl-10 p-2.5 rounded-xl border-none bg-brand-bgLight dark:bg-brand-bgDark/50 text-sm focus:outline-none focus:ring-1 focus:ring-brand-blue/30"
        />
      </div>

      {/* Estado de Carregamento */}
      {carregando && (
        <div className="py-12 flex justify-center items-center text-gray-400 gap-2 font-medium text-sm">
          <FiLoader className="animate-spin text-brand-blue" size={20} />
          Carregando histórico de estudos...
        </div>
      )}

      {/* Lista de Registros */}
      {!carregando && (
        <div className="space-y-4">
          {historicoFiltrado.map(reg => {
            const totalSegundos = Number(reg.tempoEstudado) || 0;
            const horas = Math.floor(totalSegundos / 3600);
            const minutos = Math.floor((totalSegundos % 3600) / 60);
            const segundos = totalSegundos % 60;
            const tempoFormatado = `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;

            // Cor da tag de dificuldade
            const dificuldade = reg.dificuldade || 'Normal';
            const corDificuldade = 
              dificuldade === 'Difícil' || dificuldade === 'DIFICIL' 
                ? 'bg-red-50 text-feedback-danger dark:bg-red-950/40' 
                : dificuldade === 'Fácil' || dificuldade === 'FACIL' 
                  ? 'bg-green-50 text-green-600 dark:bg-green-950/40' 
                  : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400';

            return (
              <div 
                key={reg.id} 
                className="flex items-center justify-between bg-white dark:bg-brand-cardDark p-5 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-brand-blue dark:text-blue-400 rounded-2xl">
                    <FiClock size={22} />
                  </div>
                  <div>
                    {/* 🌟 Lendo disciplinaNome */}
                    <h3 className="font-bold text-base text-gray-800 dark:text-gray-100">
                      {reg.disciplinaNome || 'Estudo Geral'}
                    </h3>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">
                      {formatarDataSegura(reg.data)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="font-black text-lg block text-gray-800 dark:text-gray-100">
                      {tempoFormatado}
                    </span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${corDificuldade}`}>
                      {dificuldade}
                    </span>
                  </div>

                  <button 
                    onClick={() => solicitarExclusao(reg.id)} 
                    className="p-2 text-gray-400 hover:text-feedback-danger hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition-colors"
                    title="Excluir registro"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}

          {historicoFiltrado.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-brand-cardDark rounded-custom border border-dashed border-gray-200 dark:border-gray-800">
              <p className="text-gray-400 text-sm">Nenhum registro de estudo encontrado.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}