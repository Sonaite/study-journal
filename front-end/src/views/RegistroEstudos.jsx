import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { estudoService } from '../services/estudoService';
import { disciplinaService } from '../services/disciplinaService';
import { FiPlay, FiPause, FiSquare, FiCheck, FiX, FiSettings, FiPlus, FiTrash2, FiCalendar, FiAlertTriangle, FiCheckCircle, FiInfo, FiEdit } from 'react-icons/fi';

export default function RegistroEstudo() {
  const { user } = useApp();

  const audioRef = useRef(null);

  // Estados principais
  const [materiasObjeto, setMateriasObjeto] = useState([]); 
  const [disciplinaIdSelecionada, setDisciplinaIdSelecionada] = useState('');
  
  // Estados do Cronômetro
  const [isAtivo, setIsAtivo] = useState(false);
  const [segundos, setSegundos] = useState(0);
  
  // Estados da Meta
  const [metaSegundos, setMetaSegundos] = useState(0);
  const [metaInputMinutos, setMetaInputMinutos] = useState(''); 
  const [alarmeTocou, setAlarmeTocou] = useState(false);
  const [isFinalizando, setIsFinalizando] = useState(false);

  // 🌟 NOVOS ESTADOS PARA FEEDBACK VISUAL (Toast e Modal de Exclusão)
  const [toast, setToast] = useState({ show: false, texto: '', tipo: 'success' });
  const [modalExclusao, setModalExclusao] = useState({ show: false, obj: null });
  const [modalEdicaoDisciplina, setModalEdicaoDisciplina] = useState({ show: false, obj: null, nome: '' });

  const [dificuldade, setDificuldade] = useState('Normal');
  const [isAdicionando, setIsAdicionando] = useState(false);
  const [novaMateria, setNovaMateria] = useState('');
  const [mostrarTodas, setMostrarTodas] = useState(false);

  // Lançamento Manual
  const [modalManual, setModalManual] = useState(false);
  const [manualData, setManualData] = useState(new Date().toISOString().split('T')[0]);
  const [manualDisciplinaId, setManualDisciplinaId] = useState('');
  const [manualHoras, setManualHoras] = useState(0);
  const [manualMinutos, setManualMinutos] = useState(0);
  const [manualDificuldade, setManualDificuldade] = useState('Normal');

  const dificuldades = [
    { label: 'Fácil', cor: 'bg-green-100 text-green-700 dark:bg-green-950/50' },
    { label: 'Normal', cor: 'bg-blue-100 text-brand-lightBlue dark:bg-blue-950/50' },
    { label: 'Difícil', cor: 'bg-red-100 text-feedback-danger dark:bg-red-950/50' }
  ];

  useEffect(() => {
    if (user?.id) carregarDisciplinas();
  }, [user?.id]);

  const carregarDisciplinas = async () => {
    try {
      const resposta = await disciplinaService.listarPorUsuario(user.id);
      const lista = Array.isArray(resposta) ? resposta : [];
      setMateriasObjeto(lista);
      if (lista.length > 0 && !disciplinaIdSelecionada) {
        setDisciplinaIdSelecionada(lista[0].id);
      }
    } catch (error) {
      console.error("Erro ao carregar disciplinas do banco:", error);
    }
  };

  // 🌟 Função para disparar a notificação flutuante
  const mostrarFeedback = (texto, tipo = 'success') => {
    setToast({ show: true, texto, tipo });
    setTimeout(() => setToast({ show: false, texto: '', tipo: 'success' }), 3000);
  };

  // LÓGICA DO CRONÔMETRO
  useEffect(() => {
    let intervalo = null;
    if (isAtivo) {
      intervalo = setInterval(() => {
        setSegundos(seg => seg + 1);
      }, 1000);
    } else {
      clearInterval(intervalo);
    }
    return () => clearInterval(intervalo);
  }, [isAtivo]);

  // LÓGICA DA META
  useEffect(() => {
    if (isAtivo && metaSegundos > 0 && segundos >= metaSegundos) {
      setIsAtivo(false); 
      setAlarmeTocou(true); 
      tocarAlarme(); 
    }
  }, [segundos, metaSegundos, isAtivo]);

  const tocarAlarme = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0; 
      audioRef.current.play().catch(e => console.log("Áudio bloqueado", e));
    }
  };

  const handleIniciarCronometro = () => {
    if (!disciplinaIdSelecionada) {
      mostrarFeedback("Cadastre e selecione uma matéria antes!", "danger");
      return;
    }
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }).catch(e => console.log("Áudio silencioso falhou", e));
    }
    setIsAtivo(true);
  };

  const formatarTempo = (totalSegundos) => {
    const h = Math.floor(totalSegundos / 3600);
    const m = Math.floor((totalSegundos % 3600) / 60);
    const s = totalSegundos % 60;
    if (h > 0) return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleMetaInputChange = (e) => {
    const valor = e.target.value;
    setMetaInputMinutos(valor);
    const minutosNum = Number(valor);
    if (minutosNum > 0) {
      setMetaSegundos(minutosNum * 60);
    } else {
      setMetaSegundos(0);
    }
  };

  const adicionarTempo = (minutosAdicionais) => {
    setMetaSegundos(prev => prev + (minutosAdicionais * 60));
    setAlarmeTocou(false);
    setIsAtivo(true); 
  };

  const handleSalvarNova = async () => {
    const limpa = novaMateria.trim();
    if (!limpa || !user?.id) return;
    try {
      const criada = await disciplinaService.criar({ nome: limpa, usuarioId: user.id });
      await carregarDisciplinas();
      setDisciplinaIdSelecionada(criada.id);
      setIsAdicionando(false);
      setNovaMateria('');
      mostrarFeedback("Nova disciplina criada!", "success");
    } catch (error) {
      mostrarFeedback("Erro ao salvar disciplina.", "danger");
    }
  };

  const handleIniciarEdicaoDisciplina = (disciplina, e) => {
    e.stopPropagation();
    setModalEdicaoDisciplina({ show: true, obj: disciplina, nome: disciplina.nome || '' });
  };

  const handleSalvarEdicaoDisciplina = async (e) => {
    e.preventDefault();
    const nome = modalEdicaoDisciplina.nome.trim();
    if (!nome) {
      mostrarFeedback("Informe o nome da disciplina.", "danger");
      return;
    }

    const nomeDuplicado = materiasObjeto.some(disciplina =>
      disciplina.id !== modalEdicaoDisciplina.obj.id
      && disciplina.nome.trim().toLowerCase() === nome.toLowerCase()
    );
    if (nomeDuplicado) {
      mostrarFeedback("Você já possui uma disciplina com esse nome.", "danger");
      return;
    }

    try {
      const atualizada = await disciplinaService.editar(modalEdicaoDisciplina.obj.id, { nome });
      setMateriasObjeto(disciplinas => disciplinas.map(disciplina =>
        disciplina.id === atualizada.id ? atualizada : disciplina
      ));
      setModalEdicaoDisciplina({ show: false, obj: null, nome: '' });
      mostrarFeedback("Disciplina atualizada com sucesso!", "success");
    } catch (error) {
      mostrarFeedback("Erro ao atualizar disciplina: " + error.message, "danger");
    }
  };

  // 🌟 NOVA LÓGICA DE EXCLUSÃO DE MATÉRIA
  const handleSolicitarExclusaoMateria = (matObj, e) => {
    e.stopPropagation(); // Evita selecionar a matéria ao clicar na lixeira
    setModalExclusao({ show: true, obj: matObj });
  };

  const confirmarExclusaoMateria = async () => {
    try {
      await disciplinaService.excluir(modalExclusao.obj.id);
      const novaLista = materiasObjeto.filter(m => m.id !== modalExclusao.obj.id);
      setMateriasObjeto(novaLista);
      
      if (disciplinaIdSelecionada === modalExclusao.obj.id) {
        setDisciplinaIdSelecionada(novaLista[0]?.id || '');
      }
      
      setModalExclusao({ show: false, obj: null });
      mostrarFeedback("Disciplina apagada com sucesso!", "success");
      
      // Se era a última matéria, fecha a lista
      if (novaLista.length === 0) setMostrarTodas(false);
      
    } catch (error) {
      mostrarFeedback("Erro ao excluir: " + error.message, "danger");
      setModalExclusao({ show: false, obj: null });
    }
  };

  const handleAbrirFinalizacao = () => {
    if (segundos < 60) {
      mostrarFeedback("Estude pelo menos 1 minuto para registrar!", "danger");
      setIsAtivo(false);
      setSegundos(0);
      setMetaSegundos(0);
      setMetaInputMinutos('');
      setAlarmeTocou(false);
      return;
    }
    setIsAtivo(false);
    setIsFinalizando(true);
  };

  const handleSalvarDefinitivo = async () => {
    const dataHoje = new Date().toISOString().split('T')[0];

    try {
      await estudoService.criar({
        data: dataHoje, 
        disciplinaId: Number(disciplinaIdSelecionada),
        tempoEstudado: segundos,
        dificuldade: dificuldade,
        usuarioId: user.id
      });
      
      mostrarFeedback(`Sessão salva com sucesso!`, "success"); // 🌟 SUAVIZADO
      
      setIsAtivo(false); 
      setSegundos(0); 
      setMetaSegundos(0);
      setMetaInputMinutos('');
      setAlarmeTocou(false);
      setIsFinalizando(false);
      setDificuldade('Normal');
    } catch (error) {
      mostrarFeedback("Erro ao salvar sessão.", "danger");
    }
  };

  const handleSalvarManual = async (e) => {
    e.preventDefault();
    if (!manualDisciplinaId) { mostrarFeedback("Selecione uma disciplina.", "danger"); return; }
    if (manualHoras === 0 && manualMinutos === 0) { mostrarFeedback("Informe o tempo.", "danger"); return; }

    const totalSegundos = (manualHoras * 3600) + (manualMinutos * 60);

    try {
      await estudoService.criar({
        data: manualData,
        disciplinaId: Number(manualDisciplinaId),
        tempoEstudado: totalSegundos,
        dificuldade: manualDificuldade,
        usuarioId: user.id
      });
      
      mostrarFeedback("Registro manual adicionado!", "success"); // 🌟 SUAVIZADO
      
      setModalManual(false);
      setManualDisciplinaId(''); setManualHoras(0); setManualMinutos(0); setManualDificuldade('Normal');
    } catch (error) {
      mostrarFeedback("Erro ao salvar.", "danger");
    }
  };

  const top4Materias = materiasObjeto.slice(0, 4);
  const temMateriasCadastradas = materiasObjeto.length > 0;
  const bloqueiaTrocaMateria = isAtivo || segundos > 0;

  return (
    <div className="p-6 space-y-8 fade-in relative">
      
      {/* 🌟 TOAST FLUTUANTE DE FEEDBACK */}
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

      {/* 🌟 MODAL CUSTOMIZADO DE EXCLUSÃO DE DISCIPLINA */}
      {modalExclusao.show && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-[120] animate-in fade-in">
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-3xl shadow-2xl w-full max-w-sm border border-red-100 dark:border-red-900/30 animate-in zoom-in-95 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/50 flex items-center justify-center text-red-500 mb-4">
              <FiAlertTriangle size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Excluir "{modalExclusao.obj?.nome}"?</h3>
            <p className="text-red-500 dark:text-red-400 text-sm font-bold mb-1">
              Ação irreversível!
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-xs mb-6 px-2">
              Se você apagar esta disciplina, <b className="text-gray-700 dark:text-gray-200">todo o histórico, estatísticas e calendário</b> vinculados a ela serão apagados permanentemente.
            </p>
            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setModalExclusao({ show: false, obj: null })}
                className="flex-1 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmarExclusaoMateria}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-colors shadow-lg shadow-red-500/30"
              >
                Apagar Tudo
              </button>
            </div>
          </div>
        </div>
      )}

      <audio 
        ref={audioRef} 
        src="https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg" 
        preload="auto" 
      />

      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Registro de Estudos</h1>
          <p className="text-gray-400">Inicie o cronômetro e foque nos seus estudos.</p>
        </div>
        <button 
          onClick={() => setModalManual(true)}
          disabled={bloqueiaTrocaMateria}
          className="flex items-center justify-center gap-2 text-sm font-bold text-gray-500 hover:text-brand-blue bg-white dark:bg-brand-cardDark px-4 py-2.5 rounded-xl shadow-soft border border-gray-100 dark:border-gray-800 transition-all disabled:opacity-50"
        >
          <FiCalendar size={18} /> Lançamento Manual
        </button>
      </div>

      <div className="bg-white dark:bg-brand-cardDark p-8 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 text-center flex flex-col items-center">
        
        {!isFinalizando ? (
          <>
            <p className="text-sm font-semibold text-gray-400 mb-4">
              {bloqueiaTrocaMateria ? 'Você está estudando:' : 'Qual assunto você vai estudar agora?'}
            </p>

            <div className="flex flex-wrap justify-center items-center gap-2 mb-6 min-h-[40px]">
              {top4Materias.map(mat => (
                <button
                  key={mat.id} 
                  onClick={() => setDisciplinaIdSelecionada(mat.id)} 
                  disabled={bloqueiaTrocaMateria}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    disciplinaIdSelecionada === mat.id ? 'bg-brand-blue text-white shadow-md scale-105' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'
                  } ${bloqueiaTrocaMateria && disciplinaIdSelecionada !== mat.id ? 'hidden' : ''}`}
                >
                  {mat.nome}
                </button>
              ))}

              {!bloqueiaTrocaMateria && isAdicionando && (
                <div className="flex items-center bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 rounded-full overflow-hidden animate-in fade-in zoom-in-95">
                  <input type="text" autoFocus placeholder="Ex: Física..." value={novaMateria} onChange={e => setNovaMateria(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSalvarNova()} className="bg-transparent pl-4 py-2 text-sm font-semibold text-purple-900 dark:text-purple-200 focus:outline-none w-32" />
                  <button onClick={handleSalvarNova} className="p-2 text-purple-600 hover:bg-purple-200 transition-colors"><FiCheck size={18} /></button>
                  <button onClick={() => setIsAdicionando(false)} className="p-2 pr-3 text-gray-400 hover:text-red-500 transition-colors"><FiX size={18} /></button>
                </div>
              )}

              {!bloqueiaTrocaMateria && !isAdicionando && (
                <button onClick={() => setIsAdicionando(true)} className="flex items-center gap-1 px-4 py-2 rounded-full text-sm font-bold transition-all border border-dashed border-gray-300 dark:border-gray-600 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800"><FiPlus /> Novo</button>
              )}

              {!bloqueiaTrocaMateria && temMateriasCadastradas && (
                <button onClick={() => setMostrarTodas(true)} className="flex items-center justify-center p-2.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 transition-all"><FiSettings size={18} /></button>
              )}
            </div>

            {!bloqueiaTrocaMateria && (
              <div className="mb-6 flex flex-col items-center animate-in fade-in">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Definir Meta de Tempo</p>
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800/50 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <button 
                    onClick={() => { setMetaInputMinutos(''); setMetaSegundos(0); }} 
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${metaSegundos === 0 ? 'bg-white dark:bg-gray-700 shadow-sm text-brand-blue' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    Livre
                  </button>
                  <div className="flex items-center gap-2 px-2 border-l border-gray-200 dark:border-gray-700">
                    <input 
                      type="number" 
                      min="1" 
                      placeholder="Ex: 45"
                      value={metaInputMinutos}
                      onChange={handleMetaInputChange}
                      className="w-20 p-2 text-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-brand-cardDark text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    />
                    <span className="text-sm font-semibold text-gray-500">min</span>
                  </div>
                </div>
              </div>
            )}

            <div className="relative">
              <div className={`text-7xl md:text-8xl font-black my-4 font-mono tracking-tighter transition-colors ${alarmeTocou ? 'text-orange-500 animate-pulse' : isAtivo ? 'text-brand-blue' : 'text-gray-800 dark:text-gray-100'}`}>
                {formatarTempo(segundos)}
              </div>
              
              {metaSegundos > 0 && !alarmeTocou && (
                 <p className="text-gray-400 font-medium mb-6">Meta: {formatarTempo(metaSegundos)}</p>
              )}
            </div>

            {alarmeTocou && (
              <div className="flex gap-3 mb-6 animate-in slide-in-from-bottom-4 fade-in">
                <button onClick={() => adicionarTempo(5)} className="px-5 py-2 bg-orange-100 text-orange-700 hover:bg-orange-200 dark:bg-orange-950/40 dark:text-orange-400 rounded-full font-bold text-sm transition-all">+ 5 min</button>
                <button onClick={() => adicionarTempo(10)} className="px-5 py-2 bg-orange-100 text-orange-700 hover:bg-orange-200 dark:bg-orange-950/40 dark:text-orange-400 rounded-full font-bold text-sm transition-all">+ 10 min</button>
              </div>
            )}

            {!isAtivo && segundos === 0 ? (
              <button onClick={handleIniciarCronometro} className="bg-brand-blue hover:bg-brand-lightBlue text-white px-8 py-4 rounded-full font-bold text-lg flex items-center gap-3 transition-all hover:scale-105 shadow-lg shadow-blue-500/30">
                <FiPlay size={24} /> Iniciar Sessão
              </button>
            ) : (
              <div className="flex gap-4">
                {!alarmeTocou && (
                  <button onClick={() => setIsAtivo(!isAtivo)} className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-800 dark:text-white px-8 py-4 rounded-full font-bold text-lg flex items-center gap-2 transition-all">
                    {isAtivo ? <FiPause /> : <FiPlay />} {isAtivo ? 'Pausar' : 'Retomar'}
                  </button>
                )}
                
                <button onClick={handleAbrirFinalizacao} className="bg-feedback-danger hover:bg-red-600 text-white px-8 py-4 rounded-full font-bold text-lg flex items-center gap-2 transition-all hover:scale-105 shadow-lg shadow-red-500/30">
                  <FiSquare size={20} /> Finalizar
                </button>
              </div>
            )}
          </>
        ) : (
          
          <div className="animate-in zoom-in-95 fade-in w-full max-w-md flex flex-col items-center">
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-950/40 text-brand-blue rounded-full flex items-center justify-center mb-4">
              <FiCheck size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-1">Sessão Concluída!</h2>
            <p className="text-gray-500 font-medium mb-6">Você estudou por <span className="text-brand-blue font-bold">{formatarTempo(segundos)}</span>.</p>
            
            <div className="w-full bg-gray-50 dark:bg-gray-800/40 p-6 rounded-2xl mb-8">
              <p className="text-sm text-gray-500 mb-4 font-bold uppercase tracking-widest">Como foi o rendimento?</p>
              <div className="flex gap-3 justify-center">
                {dificuldades.map(dif => (
                  <button key={dif.label} onClick={() => setDificuldade(dif.label)} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all border ${dificuldade === dif.label ? `${dif.cor} border-transparent scale-105 shadow-md` : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-400 hover:border-gray-300'}`}>
                    {dif.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-4 w-full">
              <button onClick={() => setIsFinalizando(false)} className="flex-1 py-4 rounded-xl font-bold text-gray-500 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 transition-colors">
                Voltar
              </button>
              <button onClick={handleSalvarDefinitivo} className="flex-1 py-4 rounded-xl font-bold text-white bg-brand-blue hover:bg-brand-lightBlue shadow-lg shadow-blue-500/30 transition-all">
                Salvar Histórico
              </button>
            </div>
          </div>
        )}
      </div>

      {modalManual && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[110] fade-in">
          <form onSubmit={handleSalvarManual} className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-md space-y-4">
            <div className="flex justify-between items-center border-b dark:border-gray-800 pb-3">
              <h2 className="text-lg font-bold flex items-center gap-2"><FiCalendar className="text-brand-blue"/> Lançamento Retroativo</h2>
              <button type="button" onClick={() => setModalManual(false)} className="text-gray-400 hover:text-gray-600"><FiX size={20} /></button>
            </div>
            
            <div className="space-y-4 pt-2">
              <div>
                <label className="text-xs font-bold text-gray-400 block mb-1">Data do Estudo</label>
                <input type="date" required value={manualData} onChange={e => setManualData(e.target.value)} max={new Date().toISOString().split('T')[0]} className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm outline-none" />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 block mb-1">Disciplina</label>
                <select required value={manualDisciplinaId} onChange={e => setManualDisciplinaId(e.target.value)} className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm outline-none">
                  <option value="">Selecione uma disciplina</option>
                  {materiasObjeto.map(m => (
                    <option key={m.id} value={m.id}>{m.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 block mb-1">Tempo Total Estudado</label>
                <div className="flex gap-4">
                  <div className="flex-1 flex items-center gap-2">
                    <input type="number" min="0" max="24" value={manualHoras} onChange={e => setManualHoras(Number(e.target.value))} className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm text-center outline-none" />
                    <span className="text-sm font-semibold text-gray-500">Horas</span>
                  </div>
                  <div className="flex-1 flex items-center gap-2">
                    <input type="number" min="0" max="59" value={manualMinutos} onChange={e => setManualMinutos(Number(e.target.value))} className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm text-center outline-none" />
                    <span className="text-sm font-semibold text-gray-500">Min.</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 block mb-2">Dificuldade</label>
                <div className="flex gap-2">
                  {dificuldades.map(dif => (
                    <button key={dif.label} type="button" onClick={() => setManualDificuldade(dif.label)} className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${manualDificuldade === dif.label ? `${dif.cor} border-transparent` : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-400'}`}>
                      {dif.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t dark:border-gray-800 mt-2">
              <button type="button" onClick={() => setModalManual(false)} className="px-4 py-2 rounded-xl text-gray-500 text-sm hover:bg-gray-100 dark:hover:bg-gray-800">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-brand-blue text-white text-sm font-bold flex items-center gap-2">
                <FiCheck /> Salvar Registro
              </button>
            </div>
          </form>
        </div>
      )}

      {mostrarTodas && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[110] fade-in">
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-sm flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center border-b dark:border-gray-800 pb-3 mb-4">
              <h2 className="text-lg font-bold">Gerenciar Disciplinas</h2>
              <button onClick={() => setMostrarTodas(false)} className="text-gray-400 hover:text-gray-600"><FiX size={20} /></button>
            </div>
            <div className="overflow-y-auto pr-2 space-y-2 flex-1">
              {materiasObjeto.map(mat => (
                <div key={mat.id} className="flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-transparent hover:border-gray-200 transition-colors">
                  <span className="flex-1 text-left font-semibold text-gray-700 dark:text-gray-200">{mat.nome}</span>
                  <button
                    type="button"
                    onClick={(e) => handleIniciarEdicaoDisciplina(mat, e)}
                    aria-label={`Editar disciplina ${mat.nome}`}
                    className="p-2 text-gray-400 hover:text-brand-lightBlue transition-colors rounded-lg"
                  >
                    <FiEdit size={16} />
                  </button>
                  <button onClick={(e) => handleSolicitarExclusaoMateria(mat, e)} className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded-lg"><FiTrash2 size={16} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {modalEdicaoDisciplina.show && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[130] fade-in">
          <form
            onSubmit={handleSalvarEdicaoDisciplina}
            className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-sm space-y-4 animate-in zoom-in-95"
          >
            <h2 className="text-lg font-bold">Editar Disciplina</h2>
            <div>
              <label htmlFor="disciplina-nome" className="text-xs text-gray-400 font-semibold mb-1 block">Nome</label>
              <input
                id="disciplina-nome"
                type="text"
                required
                maxLength={100}
                autoFocus
                value={modalEdicaoDisciplina.nome}
                onChange={e => setModalEdicaoDisciplina(estado => ({ ...estado, nome: e.target.value }))}
                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-brand-blue/20 outline-none dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setModalEdicaoDisciplina({ show: false, obj: null, nome: '' })}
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