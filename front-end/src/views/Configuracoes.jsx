import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { userService } from '../services/userService';
import { 
  FiUser, FiLock, FiDatabase, 
  FiAlertTriangle, FiTrash2, FiSave, 
  FiCheckCircle, FiInfo, FiLoader
} from 'react-icons/fi';

export default function Configuracoes() {
  const { user, setUser, logout } = useApp();
  const [activeTab, setActiveTab] = useState('perfil');

  const [perfilData, setPerfilData] = useState({
    nome: user?.nome || '',
    curso: user?.curso || ''
  });

  const [senhaData, setSenhaData] = useState({
    senhaAtual: '',
    novaSenha: '',
    confirmarSenha: ''
  });

  const [carregando, setCarregando] = useState(false);
  const [toast, setToast] = useState({ show: false, texto: '', tipo: 'success' });
  const [modalExcluir, setModalExcluir] = useState(false);

  const mostrarFeedback = (texto, tipo = 'success') => {
    setToast({ show: true, texto, tipo });
    setTimeout(() => setToast({ show: false, texto: '', tipo: 'success' }), 3000);
  };

  const handleAtualizarPerfil = async (e) => {
    e.preventDefault();
    try {
      setCarregando(true);
      const usuarioAtualizado = await userService.atualizarPerfil(user.id, perfilData);
      if (setUser) setUser(prev => ({ ...prev, ...usuarioAtualizado }));
      mostrarFeedback("Perfil atualizado no banco de dados!");
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      mostrarFeedback("Erro ao atualizar perfil.", "danger");
    } finally {
      setCarregando(false);
    }
  };

  const handleAlterarSenha = async (e) => {
    e.preventDefault();
    if (senhaData.novaSenha !== senhaData.confirmarSenha) {
      mostrarFeedback("As senhas não coincidem!", "danger");
      return;
    }

    try {
      setCarregando(true);
      await userService.alterarSenha(user.id, {
        senhaAtual: senhaData.senhaAtual,
        novaSenha: senhaData.novaSenha
      });
      setSenhaData({ senhaAtual: '', novaSenha: '', confirmarSenha: '' });
      mostrarFeedback("Senha alterada com sucesso!");
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      mostrarFeedback("Senha atual incorreta ou erro no servidor.", "danger");
    } finally {
      setCarregando(false);
    }
  };

  const handleExcluirConta = async () => {
    try {
      setCarregando(true);
      await userService.excluirConta(user.id);
      if (logout) logout();
      window.location.href = '/login';
    } catch (error) {
      console.error("Erro ao excluir conta:", error);
      mostrarFeedback("Erro ao excluir conta do sistema.", "danger");
      setCarregando(false);
      setModalExcluir(false);
    }
  };

  const tabs = [
    { id: 'perfil', label: 'Minha Conta', icon: <FiUser /> },
    { id: 'seguranca', label: 'Segurança', icon: <FiLock /> },
    { id: 'dados', label: 'Dados e Privacidade', icon: <FiDatabase /> },
  ];

  return (
    <div className="p-6 space-y-6 fade-in max-w-5xl mx-auto relative">

      {toast.show && (
        <div className="fixed top-6 right-6 z-[100] animate-in slide-in-from-right-8 fade-in duration-300">
          <div className={`backdrop-blur-md px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-sm font-semibold border ${
            toast.tipo === 'success' 
              ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-700 dark:text-emerald-400' 
              : 'bg-rose-500/15 border-rose-500/20 text-rose-700 dark:text-rose-400'
          }`}>
            {toast.tipo === 'success' ? <FiCheckCircle size={18} /> : <FiInfo size={18} />}
            {toast.texto}
          </div>
        </div>
      )}

      {modalExcluir && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[110] animate-in fade-in">
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-3xl shadow-2xl w-full max-w-sm border border-red-100 dark:border-red-900/30 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/50 flex items-center justify-center text-red-500 mb-4">
              <FiAlertTriangle size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Excluir Conta?</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              Esta ação é irreversível. Seu usuário, registros de estudos e metas serão removidos permanentemente do banco de dados.
            </p>
            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setModalExcluir(false)}
                className="flex-1 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleExcluirConta}
                disabled={carregando}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-colors shadow-lg shadow-red-500/30 flex justify-center items-center gap-2"
              >
                {carregando ? <FiLoader className="animate-spin" /> : 'Sim, Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold">Configurações</h1>
        <p className="text-gray-400 text-sm">Gerencie suas preferências de conta e segurança do sistema.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">

        <div className="w-full md:w-64 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.id 
                ? 'bg-brand-blue text-white shadow-lg shadow-blue-500/20' 
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 w-full bg-white dark:bg-brand-cardDark rounded-3xl shadow-soft border border-gray-100 dark:border-gray-800 overflow-hidden">

          {activeTab === 'perfil' && (
            <form onSubmit={handleAtualizarPerfil} className="p-8 space-y-6">
              <div className="flex items-center gap-4 pb-6 border-b border-gray-100 dark:border-gray-800">
                <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/40 text-brand-blue flex items-center justify-center font-bold text-xl">
                  {perfilData.nome ? perfilData.nome.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{perfilData.nome || 'Estudante'}</h3>
                  <p className="text-xs text-gray-400">Altere seus dados cadastrais acadêmicos.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Nome Completo</label>
                  <input 
                    type="text"
                    value={perfilData.nome}
                    onChange={e => setPerfilData({ ...perfilData, nome: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Curso / Foco</label>
                  <input 
                    type="text"
                    value={perfilData.curso}
                    onChange={e => setPerfilData({ ...perfilData, curso: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={carregando}
                className="px-6 py-3 bg-brand-blue hover:bg-blue-600 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
              >
                {carregando ? <FiLoader className="animate-spin" /> : <FiSave />} Salvar Alterações
              </button>
            </form>
          )}

          {activeTab === 'seguranca' && (
            <form onSubmit={handleAlterarSenha} className="p-8 space-y-6">
              <h3 className="font-bold text-lg">Segurança da Conta</h3>

              <div className="max-w-md space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Senha Atual</label>
                  <input 
                    type="password"
                    value={senhaData.senhaAtual}
                    onChange={e => setSenhaData({ ...senhaData, senhaAtual: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Nova Senha</label>
                  <input 
                    type="password"
                    value={senhaData.novaSenha}
                    onChange={e => setSenhaData({ ...senhaData, novaSenha: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Confirmar Nova Senha</label>
                  <input 
                    type="password"
                    value={senhaData.confirmarSenha}
                    onChange={e => setSenhaData({ ...senhaData, confirmarSenha: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={carregando}
                  className="px-6 py-3 bg-brand-blue hover:bg-blue-600 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
                >
                  {carregando ? <FiLoader className="animate-spin" /> : <FiLock />} Atualizar Senha
                </button>
              </div>
            </form>
          )}

          {activeTab === 'dados' && (
            <div className="p-8 space-y-6">
              <div>
                <h3 className="font-bold text-lg">Privacidade e Gerenciamento de Dados</h3>
                <p className="text-xs text-gray-400 mt-1">Conforme os princípios da LGPD, você tem controle total sobre suas informações.</p>
              </div>

              <div className="p-6 rounded-2xl bg-red-50/50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 space-y-4">
                <div className="flex items-center gap-3 text-red-500 font-bold">
                  <FiAlertTriangle size={22} />
                  <span>Zona de Perigo</span>
                </div>
                
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Excluir sua conta removerá todos os seus dados do banco de dados (Estudos, Hábitos e Metas).
                </p>

                <button 
                  type="button"
                  onClick={() => setModalExcluir(true)}
                  className="px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-500/20 flex items-center gap-2"
                >
                  <FiTrash2 /> Excluir Minha Conta Permanentemente
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}