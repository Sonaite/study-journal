import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { userService } from '../services/userService';
import ToastFeedback from '../components/ToastFeedback';
import { PERFIS_ESTUDO } from '../constants/perfisEstudo';
import { 
  FiUser, FiLock, FiDatabase, 
  FiAlertTriangle, FiTrash2, FiSave, 
  FiLoader
} from 'react-icons/fi';

export default function Configuracoes() {
  const { user, setUser, logout } = useApp();
  const [activeTab, setActiveTab] = useState('perfil');

  const [perfilData, setPerfilData] = useState({
    nome: '',
    email: '',
    curso: '',
    objetivo: ''
  });

  useEffect(() => {
    if (user) {
      setPerfilData({
        nome: user.nome || '',
        email: user.email || '',
        curso: user.curso || '',
        objetivo: user.objetivo || ''
      });
    }
  }, [user]);

  const [senhaData, setSenhaData] = useState({
    senhaAtual: '',
    novaSenha: '',
    confirmarSenha: ''
  });

  const [carregando, setCarregando] = useState(false);
  
  // 🌟 Estado do Feedback ajustado para usar 'sucesso' e 'erro'
  const [toast, setToast] = useState({ show: false, texto: '', tipo: 'sucesso' });
  const [modalExcluir, setModalExcluir] = useState(false);

  // 🌟 Função simplificada (o timer agora é automático lá no componente ToastFeedback)
  const mostrarFeedback = (texto, tipo = 'sucesso') => {
    setToast({ show: true, texto, tipo });
  };

  const handleAtualizarPerfil = async (e) => {
    e.preventDefault();
    
    const userId = user?.id || user?._id;
    if (!userId) {
      mostrarFeedback("Erro: ID do usuário não encontrado.", "erro");
      return;
    }

    try {
      setCarregando(true);
      
      const resposta = await userService.atualizarPerfil(userId, perfilData);
      const usuarioAtualizado = resposta?.data !== undefined ? resposta.data : resposta;

      if (usuarioAtualizado && typeof usuarioAtualizado === 'object') {
        if (setUser) setUser(prev => ({ ...prev, ...usuarioAtualizado }));
      }
      
      mostrarFeedback("As alterações foram feitas com sucesso! 🎉", "sucesso");
      
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      mostrarFeedback("Erro ao fazer as alterações.", "erro");
    } finally {
      setCarregando(false);
    }
  };

  const handleAlterarSenha = async (e) => {
    e.preventDefault();
    const userId = user?.id || user?._id;
    
    if (!userId) return;

    if (senhaData.novaSenha !== senhaData.confirmarSenha) {
      mostrarFeedback("As senhas não coincidem!", "erro");
      return;
    }

    try {
      setCarregando(true);
      await userService.alterarSenha(userId, {
        senhaAtual: senhaData.senhaAtual,
        novaSenha: senhaData.novaSenha
      });
      setSenhaData({ senhaAtual: '', novaSenha: '', confirmarSenha: '' });
      mostrarFeedback("Senha alterada com sucesso!", "sucesso");
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      mostrarFeedback("Senha atual incorreta ou erro no servidor.", "erro");
    } finally {
      setCarregando(false);
    }
  };

  const handleExcluirConta = async () => {
    const userId = user?.id || user?._id;
    if (!userId) return;

    try {
      setCarregando(true);
      await userService.excluirConta(userId);
      if (logout) await logout();
      window.location.href = '/login';
    } catch (error) {
      console.error("Erro ao excluir conta:", error);
      mostrarFeedback("Erro ao excluir conta do sistema.", "erro");
      setCarregando(false);
      setModalExcluir(false);
    }
  };

  const tabs = [
    { id: 'perfil', label: 'Minha Conta', icon: <FiUser /> },
    { id: 'seguranca', label: 'Segurança', icon: <FiLock /> },
    { id: 'dados', label: 'Dados e Privacidade', icon: <FiDatabase /> },
  ];

  const primeiraLetra = perfilData.nome ? perfilData.nome.charAt(0).toUpperCase() : 'U';

  return (
    <div className="p-6 space-y-6 fade-in max-w-5xl mx-auto relative">

      {/* 🌟 NOSSO COMPONENTE DE FEEDBACK PADRONIZADO! */}
      <ToastFeedback 
        visivel={toast.show} 
        mensagem={toast.texto} 
        tipo={toast.tipo} 
        onClose={() => setToast({ ...toast, show: false })} 
      />

      {/* 🌟 MODAL CUSTOMIZADO DE EXCLUSÃO */}
      {modalExcluir && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-[110] animate-in fade-in">
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-3xl shadow-2xl w-full max-w-sm border border-red-100 dark:border-red-900/30 animate-in zoom-in-95 flex flex-col items-center text-center">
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
                {carregando ? <FiLoader className="animate-spin" /> : null} 
                <span>{carregando ? 'Excluindo...' : 'Sim, Excluir'}</span>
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
              {tab.icon} <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 w-full bg-white dark:bg-brand-cardDark rounded-3xl shadow-soft border border-gray-100 dark:border-gray-800 overflow-hidden">

          {activeTab === 'perfil' && (
            <form onSubmit={handleAtualizarPerfil} className="p-8 space-y-6">
              <div className="flex items-center gap-4 pb-6 border-b border-gray-100 dark:border-gray-800">
                <div className="w-16 h-16 rounded-full bg-brand-blue text-white flex items-center justify-center font-bold text-2xl shadow-md">
                  {primeiraLetra}
                </div>
                <div>
                  <h3 className="font-bold text-lg dark:text-white">{perfilData.nome || 'Estudante'}</h3>
                  <p className="text-xs text-gray-400">Avatar gerado pela inicial do seu nome.</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">Nome Completo</label>
                  <input 
                    type="text"
                    value={perfilData.nome}
                    onChange={e => setPerfilData({ ...perfilData, nome: e.target.value })}
                    className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 dark:text-white"
                    required
                  />
                </div>
                
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">E-mail</label>
                  <input 
                    type="email"
                    value={perfilData.email}
                    onChange={e => setPerfilData({ ...perfilData, email: e.target.value })}
                    className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 dark:text-white"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase">Curso / Foco</label>
                    <input 
                      type="text"
                      value={perfilData.curso}
                      onChange={e => setPerfilData({ ...perfilData, curso: e.target.value })}
                      className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 dark:text-white"
                      placeholder="Ex: Engenharia, Direito..."
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase">Perfil de estudo</label>
                    <select
                      value={perfilData.objetivo}
                      onChange={e => setPerfilData({ ...perfilData, objetivo: e.target.value })}
                      className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 dark:text-white"
                    >
                      {perfilData.objetivo && !PERFIS_ESTUDO.includes(perfilData.objetivo) && (
                        <option value={perfilData.objetivo}>{perfilData.objetivo}</option>
                      )}
                      {PERFIS_ESTUDO.map(perfil => (
                        <option key={perfil} value={perfil}>{perfil}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={carregando}
                className="px-6 py-3 bg-brand-blue hover:bg-blue-600 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
              >
                {carregando ? <FiLoader className="animate-spin" /> : <FiSave />} 
                <span>{carregando ? 'Salvando...' : 'Salvar Alterações'}</span>
              </button>
            </form>
          )}

          {activeTab === 'seguranca' && (
            <form onSubmit={handleAlterarSenha} className="p-8 space-y-6">
              <h3 className="font-bold text-lg dark:text-white">Segurança da Conta</h3>

              <div className="max-w-md space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Senha Atual</label>
                  <input 
                    type="password"
                    value={senhaData.senhaAtual}
                    onChange={e => setSenhaData({ ...senhaData, senhaAtual: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 dark:text-white"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Nova Senha</label>
                  <input 
                    type="password"
                    minLength={4}
                    value={senhaData.novaSenha}
                    onChange={e => setSenhaData({ ...senhaData, novaSenha: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 dark:text-white"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Confirmar Nova Senha</label>
                  <input 
                    type="password"
                    minLength={4}
                    value={senhaData.confirmarSenha}
                    onChange={e => setSenhaData({ ...senhaData, confirmarSenha: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 dark:text-white"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={carregando}
                  className="px-6 py-3 bg-brand-blue hover:bg-blue-600 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
                >
                  {carregando ? <FiLoader className="animate-spin" /> : <FiLock />} 
                  <span>{carregando ? 'Atualizando...' : 'Atualizar Senha'}</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'dados' && (
            <div className="p-8 space-y-6">
              <div>
                <h3 className="font-bold text-lg dark:text-white">Privacidade e Gerenciamento de Dados</h3>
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
                  <FiTrash2 /> <span>Excluir Minha Conta Permanentemente</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}