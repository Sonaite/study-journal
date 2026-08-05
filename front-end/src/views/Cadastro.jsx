import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { authService } from '../services/authService';
import { FiArrowLeft, FiCheckCircle } from 'react-icons/fi'; // 🌟 Importamos os ícones

export default function Cadastro() {
  const navigate = useNavigate();
  const { setUser } = useApp();
  
  const [form, setForm] = useState({ 
    nome: '', 
    email: '', 
    senha: '', 
    curso: '', 
    objetivo: 'Universitário' 
  });
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false); // 🌟 Estado para controlar a mensagem de sucesso
  const [carregando, setCarregando] = useState(false); // 🌟 Estado para bloquear o botão enquanto processa

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setSucesso(false);
    setCarregando(true);

    const dadosParaEnvio = {
      nome: form.nome,
      email: form.email,
      senha: form.senha,
      curso: form.curso.trim() === '' ? null : form.curso,
      objetivo: form.objetivo
    };

    try {
      await authService.cadastrar(dadosParaEnvio);

      // 🌟 Ativa a mensagem visual e espera 2.5s antes de mudar de tela
      setSucesso(true);
      setTimeout(() => {
        navigate('/login');
      }, 2500);

    } catch (err) {
      setCarregando(false); // Libera o botão se der erro
      if (err.message.includes('Fetch') || err.message.includes('fetch') || err.message.includes('Failed')) {
        setErro('Erro de Conexão: O servidor Java (Back-end) está desligado ou inacessível na porta 8080.');
      } else {
        setErro(err.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-brand-bgLight dark:bg-brand-bgDark flex items-center justify-center p-4 fade-in">
      <div className="bg-white dark:bg-brand-cardDark p-8 rounded-custom shadow-soft w-full max-w-lg space-y-6 border border-gray-100 dark:border-gray-800 relative">
        
        {/* 🌟 Botão discreto de Voltar para o Login */}
        <button 
          type="button"
          onClick={() => navigate('/login')} 
          className="flex items-center gap-1 text-sm font-bold text-gray-400 hover:text-brand-blue transition-colors"
        >
          <FiArrowLeft size={16} /> Voltar ao Login
        </button>

        <div className="text-center">
          <h2 className="text-2xl font-black text-brand-blue dark:text-white font-sans">Criar Nova Conta</h2>
          <p className="text-gray-400 text-sm mt-1">Crie seu perfil de estudos agora mesmo.</p>
        </div>

        {/* Exibição de Erros */}
        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl font-medium animate-in fade-in">
            {erro}
          </div>
        )}

        {/* 🌟 Exibição de Sucesso Elegante */}
        {sucesso && (
          <div className="p-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl font-medium flex items-center gap-2 animate-in fade-in zoom-in-95">
            <FiCheckCircle size={20} className="flex-shrink-0" />
            <span>Conta criada com sucesso! Redirecionando para o login...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase">Nome</label>
              <input type="text" required disabled={carregando} value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} className="w-full mt-1 p-3 rounded-xl border dark:border-gray-700 bg-transparent text-sm disabled:opacity-50" placeholder="Seu nome completo" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase">E-mail</label>
              <input type="email" required disabled={carregando} value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full mt-1 p-3 rounded-xl border dark:border-gray-700 bg-transparent text-sm disabled:opacity-50" placeholder="exemplo@email.com" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase">Curso Atual</label>
              <input type="text" required disabled={carregando} value={form.curso} onChange={e => setForm({...form, curso: e.target.value})} className="w-full mt-1 p-3 rounded-xl border dark:border-gray-700 bg-transparent text-sm disabled:opacity-50" placeholder="Ex: Ciência da Computação" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase">Perfil / Objetivo</label>
              <select value={form.objetivo} disabled={carregando} onChange={e => setForm({...form, objetivo: e.target.value})} className="w-full mt-1 p-3 rounded-xl border dark:border-gray-700 bg-transparent dark:bg-brand-cardDark text-sm disabled:opacity-50">
                <option value="Universitário">Estudante Universitário</option>
                <option value="Concurseiro">Concurseiros</option>
                <option value="Ensino Médio">Estudante de Ensino Médio</option>
                <option value="Geral">Criação de Hábitos Gerais</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 uppercase">Senha</label>
            <input type="password" required disabled={carregando} value={form.senha} onChange={e => setForm({...form, senha: e.target.value})} className="w-full mt-1 p-3 rounded-xl border dark:border-gray-700 bg-transparent text-sm disabled:opacity-50" placeholder="Crie uma senha forte" />
          </div>

          <button 
            type="submit" 
            disabled={carregando}
            className={`w-full py-3 rounded-xl font-bold transition-all shadow-md pt-2 ${
              sucesso ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-brand-blue hover:bg-brand-lightBlue text-white active:scale-[0.98]'
            } disabled:opacity-70 disabled:cursor-not-allowed`}
          >
            {carregando ? (sucesso ? 'Criado!' : 'Aguarde...') : 'Confirmar e Registrar'}
          </button>
        </form>
      </div>
    </div>
  );
}