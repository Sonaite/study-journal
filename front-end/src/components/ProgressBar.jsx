import React from 'react';

export default function ProgressBar({ titulo, progresso }) {
  // Garante que o progresso fique estritamente entre 0 e 100
  const percentual = Math.min(100, Math.max(0, progresso));

  // Define a cor, ícone e texto com base na porcentagem
  let corBarra = "from-brand-lightBlue to-brand-blue";
  let icone = "🏁";
  let textoMotivacional = "Vamos começar?";

  if (percentual >= 100) {
    corBarra = "from-green-400 to-feedback-success";
    icone = "🎉";
    textoMotivacional = "Meta Alcançada!";
  } else if (percentual >= 75) {
    corBarra = "from-blue-400 to-brand-blue";
    icone = "🔥";
    textoMotivacional = "Quase lá, não pare agora!";
  } else if (percentual >= 40) {
    corBarra = "from-orange-400 to-feedback-warning";
    icone = "💪";
    textoMotivacional = "No caminho certo!";
  } else if (percentual > 0) {
    corBarra = "from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-500";
    icone = "🌱";
    textoMotivacional = "Cada passo conta!";
  }

  return (
    <div className="w-full mt-4">
      {/* Cabeçalho da Barra */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-2 gap-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-800 dark:text-gray-100">{titulo}</span>
          <span className="text-xs font-medium text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800/50 px-2 py-0.5 rounded-md">
            {icone} {textoMotivacional}
          </span>
        </div>
        <span className="text-sm font-black text-brand-blue dark:text-blue-400">
          {percentual}%
        </span>
      </div>
      
      {/* Container do fundo da barra */}
      <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
        {/* Preenchimento animado com gradiente */}
        <div 
          className={`h-full rounded-full bg-gradient-to-r ${corBarra} transition-all duration-1000 ease-out relative`}
          style={{ width: `${percentual}%` }}
        >
          {/* Efeito de brilho super suave na barra preenchida */}
          <div className="absolute top-0 left-0 right-0 bottom-0 bg-white/20 animate-pulse rounded-full"></div>
        </div>
      </div>
    </div>
  );
}