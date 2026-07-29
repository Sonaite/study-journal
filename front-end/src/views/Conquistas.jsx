import React from 'react';
import { useConquistas } from '../hooks/useConquistas';
import Card from '../components/Card';

export default function Conquistas() {
  const { medalhas, totalDesbloqueadas } = useConquistas();

  return (
    <div className="p-6 space-y-6 fade-in">
      {/* Cabeçalho com Placar Geral */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-brand-blue text-white p-6 rounded-custom shadow-soft gap-4">
        <div>
          <h1 className="text-2xl font-bold">Galeria de Conquistas</h1>
          <p className="text-blue-100 text-sm mt-1">Transforme sua rotina de estudos em conquistas reais.</p>
        </div>
        <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl text-center">
          <span className="text-xs font-semibold uppercase block tracking-wider text-blue-200">Desbloqueadas</span>
          <span className="text-2xl font-black">{totalDesbloqueadas} / {medalhas.length}</span>
        </div>
      </div>

      {/* Grid de Medalhas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medalhas.map(medalha => (
          <Card 
            key={medalha.id} 
            className={`flex flex-col justify-between relative overflow-hidden transition-all duration-300 ${
              medalha.desbloqueada 
                ? 'border-brand-blue/30 bg-gradient-to-br from-white to-blue-50/20 dark:from-brand-cardDark dark:to-blue-950/10' 
                : 'opacity-60 grayscale-[40%]'
            }`}
          >
            {/* Efeito visual de fundo para medalhas ganhas */}
            {medalha.desbloqueada && (
              <div className="absolute -right-4 -top-4 w-16 h-16 bg-brand-blue/5 rounded-full blur-xl" />
            )}

            <div className="space-y-3">
              <div className="flex justify-between items-start">
                {/* Ícone Gigante */}
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm ${
                  medalha.desbloqueada ? 'bg-blue-100 dark:bg-blue-900/50' : 'bg-gray-100 dark:bg-gray-800'
                }`}>
                  {medalha.icone}
                </div>
                
                {/* Tag de Status */}
                <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-md ${
                  medalha.desbloqueada 
                    ? 'bg-green-100 text-feedback-success dark:bg-green-950/40' 
                    : 'bg-gray-100 text-gray-400 dark:bg-gray-800'
                }`}>
                  {medalha.desbloqueada ? 'Ganhou' : 'Bloqueada'}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-base text-gray-850 dark:text-white">{medalha.titulo}</h3>
                <p className="text-xs text-gray-400 dark:text-gray-400 mt-1 leading-relaxed">{medalha.descricao}</p>
              </div>
            </div>

            {/* Progresso para a conquista */}
            <div className="mt-5 space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold text-gray-400">
                <span>Progresso</span>
                <span>{medalha.metaTexto}</span>
              </div>
              <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${
                    medalha.desbloqueada ? 'bg-brand-blue' : 'bg-brand-lightBlue/60'
                  }`}
                  style={{ width: `${medalha.progresso}%` }}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}