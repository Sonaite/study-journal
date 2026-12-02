import { useState } from 'react';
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

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_35%),linear-gradient(135deg,_#f8fbff_0%,_#f5f7ff_100%)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.12),_transparent_35%),linear-gradient(135deg,_#111827_0%,_#1f2937_100%)] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-6xl overflow-hidden rounded-[2rem] border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-cardDark shadow-[0_20px_60px_-20px_rgba(15,23,42,0.25)]">
        <div className="flex flex-col lg:flex-row">
          
          {/* Lado Esquerdo - Limpo e direto com apenas a frase escolhida */}
          <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-brand-blue via-brand-lightBlue to-sky-500 p-12 text-white">
            <div>
              <div className="inline-flex rounded-2xl bg-white/15 px-3.5 py-1.5 text-sm font-semibold backdrop-blur">Study Journal</div>
            </div>
            
            <div>
              <h1 className="text-4xl font-black leading-tight">Acompanhe estudos, metas e hábitos em uma plataforma única.</h1>
            </div>

            <div className="text-xs text-blue-50/70">
              © Study Journal. Todos os direitos reservados.
            </div>
          </div>

          {/* Lado Direito - Formulário de Login */}
          <div className="w-full lg:w-1/2 p-8 sm:p-12 flex flex-col justify-center">
            <div className="mb-8 text-center lg:text-left">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-blue">Acesso ao sistema</p>
              <h2 className="mt-2 text-3xl font-black text-brand-blue dark:text-white">Bem-vindo de volta</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-gray-400">Entre para continuar seu plano de estudos e hábitos.</p>
            </div>

            {erro && (
              <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                {erro}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-gray-400">E-mail</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-700 outline-none transition focus:border-brand-blue focus:bg-white focus:ring-4 focus:ring-brand-blue/10 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100 dark:focus:bg-gray-800"
                  placeholder="seu@email.com"
                />
              </div>

              <div className="relative">
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-gray-400">Senha</label>
                <input
                  type={verSenha ? 'text' : 'password'}
                  required
                  value={form.senha}
                  onChange={(e) => setForm({ ...form, senha: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-20 text-sm text-slate-700 outline-none transition focus:border-brand-blue focus:bg-white focus:ring-4 focus:ring-brand-blue/10 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100 dark:focus:bg-gray-800"
                  placeholder="••••••••"
                />
                <button 
                  type="button" 
                  onClick={() => setVerSenha(!verSenha)} 
                  className="absolute right-4 top-10 text-xs font-bold uppercase tracking-wider text-brand-blue hover:text-brand-lightBlue transition"
                >
                  {verSenha ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>

              <button 
                type="submit" 
                className="w-full mt-2 rounded-2xl bg-brand-blue px-4 py-3.5 font-bold text-white transition hover:bg-brand-lightBlue shadow-lg shadow-brand-blue/25 active:scale-[0.98]"
              >
                Entrar no sistema
              </button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-500 dark:text-gray-400">
              Ainda não tem conta?{' '}
              <Link to="/cadastro" className="font-bold text-brand-blue hover:underline">
                Criar conta
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}