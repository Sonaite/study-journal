import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { authService } from '../services/authService'; // 🌟 Importação corrigida

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useApp();
  const [form, setForm] = useState({ email: '', senha: '' });
  const [verSenha, setVerSenha] = useState(false);
  const [erro, setErro] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro('');

    if (!form.email.includes('@') || form.senha.length < 4) {
      setErro('Informe um e-mail válido e uma senha com pelo menos 4 caracteres.');
      return;
    }

    try {
      // 🚀 Autenticação usando o service
      const usuarioValidado = await authService.logar({ email: form.email, senha: form.senha });

      const perfilCompleto = {
        id: usuarioValidado.id,
        nome: usuarioValidado.nome,
        email: usuarioValidado.email,
        curso: usuarioValidado.curso || 'Engenharia',
        objetivo: usuarioValidado.objetivo || 'Foco Absoluto',
        horasDiarias: usuarioValidado.horasDiarias || 4,
        onboardingComplete: usuarioValidado.onboardingComplete || false,
      };

      setUser(perfilCompleto);
      localStorage.setItem('usuario', JSON.stringify(perfilCompleto));

      if (perfilCompleto.onboardingComplete) {
        navigate('/app', { replace: true });
      } else {
        navigate('/onboarding', { replace: true });
      }

    } catch (error) {
      if (error.message.includes('Fetch') || error.message.includes('fetch') || error.message.includes('Failed')) {
        setErro('Erro de Conexão: O servidor Java (Back-end) está desligado ou inacessível na porta 8080.');
      } else {
        setErro(error.message);
      }
    }
  };

  // Mantenha o seu "return ( ... visual ... )" original aqui embaixo sem mexer em nada!
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_35%),linear-gradient(135deg,_#f8fbff_0%,_#f5f7ff_100%)] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-6xl overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-[0_20px_60px_-20px_rgba(15,23,42,0.25)]">
        <div className="flex flex-col lg:flex-row">
          <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-brand-blue via-brand-lightBlue to-sky-500 p-10 text-white">
            <div>
              <div className="mb-6 inline-flex rounded-2xl bg-white/15 px-3 py-2 text-sm font-semibold backdrop-blur">EduHabits</div>
              <h1 className="text-4xl font-black leading-tight">Acompanhe estudos, metas e hábitos em uma única plataforma.</h1>
              <p className="mt-4 max-w-md text-sm text-blue-50/90">Seu painel para organizar rotina, evoluir com consistência e manter o foco no que importa.</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 p-4 text-sm backdrop-blur">
              <p className="font-semibold">Fluxo pensado para parecer um systema real</p>
              <p className="mt-2 text-blue-50/90">Login, onboarding e painel conectados para uma experiência mais profissional.</p>
            </div>
          </div>

          <div className="w-full lg:w-1/2 p-8 sm:p-10">
            <div className="mb-8 text-center lg:text-left">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-blue">Acesso ao sistema</p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">Bem-vindo de volta</h2>
              <p className="mt-2 text-sm text-slate-500">Entre para continuar seu plano de estudos e hábitos.</p>
            </div>

            {erro && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-600">{erro}</div>}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">E-mail</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-brand-blue focus:bg-white"
                  placeholder="seu@email.com"
                />
              </div>

              <div className="relative">
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Senha</label>
                <input
                  type={verSenha ? 'text' : 'password'}
                  required
                  value={form.senha}
                  onChange={(e) => setForm({ ...form, senha: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pr-20 text-sm text-slate-700 outline-none transition focus:border-brand-blue focus:bg-white"
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setVerSenha(!verSenha)} className="absolute right-3 top-10 text-sm font-semibold text-brand-blue">
                  {verSenha ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>

              <button type="submit" className="w-full rounded-2xl bg-brand-blue px-4 py-3 font-semibold text-white transition hover:bg-brand-lightBlue">
                Entrar no sistema
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-slate-500">
              Ainda não tem conta?{' '}
              <Link to="/cadastro" className="font-semibold text-brand-blue hover:underline">
                Criar conta
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}