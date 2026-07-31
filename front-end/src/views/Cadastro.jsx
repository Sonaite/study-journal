import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { authService } from '../services/authService'; // 🌟 Importação corrigida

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    const dadosParaEnvio = {
      nome: form.nome,
      email: form.email,
      senha: form.senha,
      curso: form.curso.trim() === '' ? null : form.curso,
      objetivo: form.objetivo
    };

    try {
      // 🚀 Chama o serviço estruturado
      await authService.cadastrar(dadosParaEnvio);

      alert('Conta criada com sucesso! Agora faça o seu login.');
      navigate('/login');

    } catch (err) {
      if (err.message.includes('Fetch') || err.message.includes('fetch') || err.message.includes('Failed')) {
        setErro('Erro de Conexão: O servidor Java (Back-end) está desligado ou inacessível na porta 8080.');
      } else {
        setErro(err.message);
      }
    }
  };

  // Mantenha o seu "return ( ... visual ... )" original aqui embaixo sem mexer em nada!

  return (
    <div className="min-h-screen bg-brand-bgLight dark:bg-brand-bgDark flex items-center justify-center p-4">
      <div className="bg-white dark:bg-brand-cardDark p-8 rounded-custom shadow-soft w-full max-w-lg space-y-6 border border-gray-100 dark:border-gray-800">
        <div className="text-center">
          <h2 className="text-2xl font-black text-brand-blue dark:text-white font-sans">Criar Nova Conta</h2>
          <p className="text-gray-400 text-sm mt-1">Crie seu perfil de estudos agora mesmo.</p>
        </div>

        {/* ⚠️ Exibição de Erros adicionada para você saber exatamente o problema quando testar */}
        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl font-medium">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase">Nome</label>
              <input type="text" required value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} className="w-full mt-1 p-3 rounded-xl border dark:border-gray-700 bg-transparent text-sm" placeholder="Seu nome completo" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase">E-mail</label>
              <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full mt-1 p-3 rounded-xl border dark:border-gray-700 bg-transparent text-sm" placeholder="exemplo@email.com" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase">Curso Atual</label>
              <input type="text" required value={form.curso} onChange={e => setForm({...form, curso: e.target.value})} className="w-full mt-1 p-3 rounded-xl border dark:border-gray-700 bg-transparent text-sm" placeholder="Ex: Ciência da Computação" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase">Perfil / Objetivo</label>
              <select value={form.objetivo} onChange={e => setForm({...form, objetivo: e.target.value})} className="w-full mt-1 p-3 rounded-xl border dark:border-gray-700 bg-transparent dark:bg-brand-cardDark text-sm">
                <option value="Universitário">Estudante Universitário</option>
                <option value="Concurseiro">Concurseiros</option>
                <option value="Ensino Médio">Estudante de Ensino Médio</option>
                <option value="Geral">Criação de Hábitos Gerais</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 uppercase">Senha</label>
            <input type="password" required value={form.senha} onChange={e => setForm({...form, senha: e.target.value})} className="w-full mt-1 p-3 rounded-xl border dark:border-gray-700 bg-transparent text-sm" placeholder="Crie uma senha forte" />
          </div>

          <button type="submit" className="w-full bg-brand-blue hover:bg-brand-lightBlue text-white py-3 rounded-xl font-bold transition-all shadow-md pt-2">
            Confirmar e Registrar
          </button>
        </form>
      </div>
    </div>
  );
}