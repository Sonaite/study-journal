import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { estudoService } from '../services/estudoService';
import { disciplinaService } from '../services/disciplinaService';
import { FiPlay, FiSquare, FiCheck, FiX, FiSettings, FiPlus, FiTrash2, FiCalendar } from 'react-icons/fi'; // 🌟 FiSettings adicionado

export default function RegistroEstudo() {
  const { user } = useApp();

  // Lista de matérias vindo DIRETO DO BANCO DE DADOS
  const [materiasObjeto, setMateriasObjeto] = useState([]); 
  
  // Estados do Cronômetro Ativo
  const [isAtivo, setIsAtivo] = useState(false);
  const [segundos, setSegundos] = useState(0);

  // Seleção
  const [materiaSelecionada, setMateriaSelecionada] = useState('');
  const [dificuldade, setDificuldade] = useState('Normal');
  
  const [isAdicionando, setIsAdicionando] = useState(false);
  const [novaMateria, setNovaMateria] = useState('');
  const [mostrarTodas, setMostrarTodas] = useState(false);

  // Lançamento Manual
  const [modalManual, setModalManual] = useState(false);
  const [manualData, setManualData] = useState(new Date().toISOString().split('T')[0]);
  const [manualMateria, setManualMateria] = useState('');
  const [manualHoras, setManualHoras] = useState(0);
  const [manualMinutos, setManualMinutos] = useState(0);
  const [manualDificuldade, setManualDificuldade] = useState('Normal');

  const dificuldades = [
    { label: 'Fácil', cor: 'bg-green-100 text-green-700 dark:bg-green-950/50' },
    { label: 'Normal', cor: 'bg-blue-100 text-brand-lightBlue dark:bg-blue-950/50' },
    { label: 'Difícil', cor: 'bg-red-100 text-feedback-danger dark:bg-red-950/50' }
  ];

  // Carrega as disciplinas salvas no Banco de Dados ao entrar na tela
  useEffect(() => {
    if (user?.id) {
      carregarDisciplinas();
    }
  }, [user?.id]);

  const carregarDisciplinas = async () => {
    try {
      const resposta = await disciplinaService.listarPorUsuario(user.id);
      const lista = Array.isArray(resposta) ? resposta : [];
      setMateriasObjeto(lista);
      if (lista.length > 0 && !materiaSelecionada) {
        setMateriaSelecionada(lista[0].nome);
      }
    } catch (error) {
      console.error("Erro ao carregar disciplinas do banco:", error);
    }
  };

  // Cronômetro
  useEffect(() => {
    let intervalo = null;
    if (isAtivo) {
      intervalo = setInterval(() => setSegundos(seg => seg + 1), 1000);
    } else if (!isAtivo && segundos !== 0) {
      clearInterval(intervalo);
    }
    return () => clearInterval(intervalo);
  }, [isAtivo, segundos]);

  const formatarTempo = (totalSegundos) => {
    const h = Math.floor(totalSegundos / 3600);
    const m = Math.floor((totalSegundos % 3600) / 60);
    const s = totalSegundos % 60;
    if (h > 0) return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Salva nova disciplina no Banco de Dados Java
  const handleSalvarNova = async () => {
    const limpa = novaMateria.trim();
    if (!limpa || !user?.id) return;

    try {
      const criada = await disciplinaService.criar({ nome: limpa, usuarioId: user.id });
      await carregarDisciplinas();
      setMateriaSelecionada(criada.nome || limpa);
      setIsAdicionando(false);
      setNovaMateria('');
    } catch (error) {
      alert("Erro ao salvar disciplina: " + error.message);
    }
  };

  const handleSelecionar = (nomeMat) => {
    if (isAtivo) return;
    setMateriaSelecionada(nomeMat);
    setMostrarTodas(false);
  };

  // Exclui a disciplina do Banco de Dados Java
  const handleDeleteMateria = async (matObj, e) => {
    e.stopPropagation();
    if (!window.confirm(`Deseja excluir "${matObj.nome}" da sua lista?`)) return;

    try {
      await disciplinaService.excluir(matObj.id);
      const novaLista = materiasObjeto.filter(m => m.id !== matObj.id);
      setMateriasObjeto(novaLista);
      if (materiaSelecionada === matObj.nome) {
        setMateriaSelecionada(novaLista[0]?.nome || '');
      }
    } catch (error) {
      alert("Erro ao excluir disciplina: " + error.message);
    }
  };

  // Salvar Cronômetro no BD
  const handleFinalizar = async () => {
    if (!materiaSelecionada) { alert("Adicione e selecione uma matéria primeiro!"); return; }
    if (segundos < 60) { alert("Estude pelo menos 1 minuto para registrar!"); setIsAtivo(false); setSegundos(0); return; }

    const horasEstudadas = (segundos / 3600).toFixed(2);
    const dataHoje = new Date().toISOString().split('T')[0];

    try {
      await estudoService.criar({
        data: dataHoje, 
        disciplina: materiaSelecionada,
        tempoEstudado: Number(horasEstudadas), 
        dificuldade: dificuldade,
        duracaoReal: formatarTempo(segundos),
        usuarioId: user.id
      });
      
      alert(`Sessão salva com sucesso no banco de dados!`);
      setIsAtivo(false); 
      setSegundos(0); 
      setDificuldade('Normal');
    } catch (error) {
      alert("Erro ao salvar sessão: " + error.message);
    }
  };

  // Salvar Lançamento Manual no BD
  const handleSalvarManual = async (e) => {
    e.preventDefault();
    const materiaLimpa = manualMateria.trim();
    
    if (!materiaLimpa) { alert("Por favor, informe a disciplina."); return; }
    if (manualHoras === 0 && manualMinutos === 0) { alert("Informe o tempo de estudo."); return; }

    const totalSegundos = (manualHoras * 3600) + (manualMinutos * 60);
    const horasEstudadas = (totalSegundos / 3600).toFixed(2);
    const duracaoFormatada = `${manualHoras.toString().padStart(2, '0')}:${manualMinutos.toString().padStart(2, '0')}:00`;

    try {
      await estudoService.criar({
        data: manualData,
        disciplina: materiaLimpa,
        tempoEstudado: Number(horasEstudadas),
        dificuldade: manualDificuldade,
        duracaoReal: duracaoFormatada,
        usuarioId: user.id
      });

      const jaExiste = materiasObjeto.some(m => m.nome.toLowerCase() === materiaLimpa.toLowerCase());
      if (!jaExiste && user?.id) {
        await disciplinaService.criar({ nome: materiaLimpa, usuarioId: user.id });
        await carregarDisciplinas();
      }

      alert("Registro manual adicionado com sucesso!");
      setModalManual(false);
      setManualMateria(''); setManualHoras(0); setManualMinutos(0); setManualDificuldade('Normal');
    } catch (error) {
      alert("Erro ao salvar lançamento manual: " + error.message);
    }
  };

  const top4Materias = materiasObjeto.slice(0, 4);
  
  // 🌟 NOVA REGRA: O botão de gerenciar aparece se tiver pelo menos 1 matéria salva
  const temMateriasCadastradas = materiasObjeto.length > 0;

  return (
    <div className="p-6 space-y-8 fade-in">
      
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Registro de Estudos</h1>
          <p className="text-gray-400">Inicie o cronômetro e foque nos seus estudos.</p>
        </div>
        <button 
          onClick={() => setModalManual(true)}
          disabled={isAtivo}
          className="flex items-center justify-center gap-2 text-sm font-bold text-gray-500 hover:text-brand-blue bg-white dark:bg-brand-cardDark px-4 py-2.5 rounded-xl shadow-soft border border-gray-100 dark:border-gray-800 transition-all disabled:opacity-50"
          title="Esqueceu de registrar? Adicione manualmente."
        >
          <FiCalendar size={18} /> Lançamento Manual
        </button>
      </div>

      {/* ÁREA DO CRONÔMETRO */}
      <div className="bg-white dark:bg-brand-cardDark p-8 rounded-custom shadow-soft border border-gray-100 dark:border-gray-800 text-center flex flex-col items-center">
        
        <p className="text-sm font-semibold text-gray-400 mb-4">Qual assunto você vai estudar agora?</p>

        {/* CHIPS DINÂMICOS DO BANCO */}
        <div className="flex flex-wrap justify-center items-center gap-2 mb-4 min-h-[40px]">
          {top4Materias.map(mat => (
            <button
              key={mat.id} onClick={() => handleSelecionar(mat.nome)} disabled={isAtivo}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                materiaSelecionada === mat.nome ? 'bg-brand-blue text-white shadow-md scale-105' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'
              } ${isAtivo ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {mat.nome}
            </button>
          ))}

          {isAdicionando ? (
            <div className="flex items-center bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 rounded-full overflow-hidden animate-in fade-in zoom-in-95">
              <input type="text" autoFocus placeholder="Ex: Física..." value={novaMateria} onChange={e => setNovaMateria(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSalvarNova()} className="bg-transparent pl-4 py-2 text-sm font-semibold text-purple-900 dark:text-purple-200 focus:outline-none w-32" />
              <button onClick={handleSalvarNova} className="p-2 text-purple-600 hover:bg-purple-200 transition-colors"><FiCheck size={18} /></button>
              <button onClick={() => setIsAdicionando(false)} className="p-2 pr-3 text-gray-400 hover:text-red-500 transition-colors"><FiX size={18} /></button>
            </div>
          ) : (
            <button onClick={() => setIsAdicionando(true)} disabled={isAtivo} className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-bold transition-all border border-dashed border-gray-300 dark:border-gray-600 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 ${isAtivo ? 'opacity-50 cursor-not-allowed' : ''}`}><FiPlus /> Novo</button>
          )}

          {/* 🌟 NOVO BOTÃO DE GERENCIAR */}
          {temMateriasCadastradas && (
            <button 
              onClick={() => setMostrarTodas(true)} 
              disabled={isAtivo} 
              title="Gerenciar Disciplinas"
              className={`flex items-center justify-center p-2.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 hover:text-brand-blue transition-all ${isAtivo ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <FiSettings size={18} />
            </button>
          )}
        </div>

        {materiasObjeto.length === 0 && !isAdicionando && (
          <div className="text-xs text-feedback-warning bg-orange-50 dark:bg-orange-950/30 px-3 py-1.5 rounded-md mt-2">⚠️ Clique em "+ Novo" para cadastrar seu primeiro assunto!</div>
        )}

        {/* Display do Relógio */}
        <div className={`text-7xl md:text-8xl font-black my-6 font-mono tracking-tighter transition-colors ${isAtivo ? 'text-brand-blue' : 'text-gray-800 dark:text-gray-100'}`}>
          {formatarTempo(segundos)}
        </div>

        {/* Botões do Cronômetro */}
        {!isAtivo && segundos === 0 ? (
          <button onClick={() => { if(!materiaSelecionada) alert("Cadastre uma matéria antes!"); else setIsAtivo(true); }} className="bg-brand-blue hover:bg-brand-lightBlue text-white px-8 py-4 rounded-full font-bold text-lg flex items-center gap-3 transition-all hover:scale-105 shadow-lg shadow-blue-500/30"><FiPlay size={24} /> Iniciar Sessão</button>
        ) : (
          <div className="flex gap-4">
            <button onClick={() => setIsAtivo(!isAtivo)} className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-800 dark:text-white px-8 py-4 rounded-full font-bold text-lg transition-all">{isAtivo ? 'Pausar' : 'Retomar'}</button>
            <button onClick={handleFinalizar} className="bg-feedback-danger hover:bg-red-600 text-white px-8 py-4 rounded-full font-bold text-lg flex items-center gap-3 transition-all hover:scale-105 shadow-lg shadow-red-500/30"><FiSquare size={24} /> Finalizar e Salvar</button>
          </div>
        )}

        {/* Dificuldade */}
        {!isAtivo && segundos > 0 && (
          <div className="mt-8 bg-gray-50 dark:bg-gray-800/40 p-4 rounded-2xl w-full max-w-md">
            <p className="text-sm text-gray-500 mb-3 font-medium">Como foi o rendimento dessa sessão?</p>
            <div className="flex gap-2 justify-center">
              {dificuldades.map(dif => (
                <button key={dif.label} onClick={() => setDificuldade(dif.label)} className={`px-4 py-2 rounded-full text-sm font-bold transition-all border ${dificuldade === dif.label ? `${dif.cor} border-transparent scale-105 shadow-sm` : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-400'}`}>{dif.label}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODAL DE LANÇAMENTO MANUAL */}
      {modalManual && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 fade-in">
          <form onSubmit={handleSalvarManual} className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-md space-y-4">
            <div className="flex justify-between items-center border-b dark:border-gray-800 pb-3">
              <h2 className="text-lg font-bold flex items-center gap-2"><FiCalendar className="text-brand-blue"/> Lançamento Retroativo</h2>
              <button type="button" onClick={() => setModalManual(false)} className="text-gray-400 hover:text-gray-600"><FiX size={20} /></button>
            </div>
            
            <div className="space-y-4 pt-2">
              <div>
                <label className="text-xs font-bold text-gray-400 block mb-1">Data do Estudo</label>
                <input type="date" required value={manualData} onChange={e => setManualData(e.target.value)} max={new Date().toISOString().split('T')[0]} className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:ring-2 focus:ring-brand-blue/20 outline-none" />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 block mb-1">Disciplina</label>
                <input type="text" required list="materias-salvas" placeholder="Ex: Matemática" value={manualMateria} onChange={e => setManualMateria(e.target.value)} className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm focus:ring-2 focus:ring-brand-blue/20 outline-none" />
                <datalist id="materias-salvas">
                  {materiasObjeto.map(m => <option key={m.id} value={m.nome} />)}
                </datalist>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 block mb-1">Tempo Total Estudado</label>
                <div className="flex gap-4">
                  <div className="flex-1 flex items-center gap-2">
                    <input type="number" min="0" max="24" value={manualHoras} onChange={e => setManualHoras(Number(e.target.value))} className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm text-center focus:ring-2 focus:ring-brand-blue/20 outline-none" />
                    <span className="text-sm font-semibold text-gray-500">Horas</span>
                  </div>
                  <div className="flex-1 flex items-center gap-2">
                    <input type="number" min="0" max="59" value={manualMinutos} onChange={e => setManualMinutos(Number(e.target.value))} className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-transparent text-sm text-center focus:ring-2 focus:ring-brand-blue/20 outline-none" />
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
              <button type="submit" className="px-4 py-2 rounded-xl bg-brand-blue text-white text-sm font-bold flex items-center gap-2 hover:bg-brand-lightBlue transition-all">
                <FiCheck /> Salvar Registro
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: VER TODAS AS DISCIPLINAS DO BANCO DE DADOS */}
      {mostrarTodas && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 fade-in">
          <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-sm flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center border-b dark:border-gray-800 pb-3 mb-4">
              <h2 className="text-lg font-bold">Gerenciar Disciplinas</h2> {/* 🌟 Título alterado */}
              <button onClick={() => setMostrarTodas(false)} className="text-gray-400 hover:text-gray-600"><FiX size={20} /></button>
            </div>
            
            <div className="overflow-y-auto pr-2 space-y-2 flex-1">
              {materiasObjeto.map(mat => (
                <div key={mat.id} className="flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-colors">
                  <button onClick={() => handleSelecionar(mat.nome)} className="flex-1 text-left font-semibold text-gray-700 dark:text-gray-200">{mat.nome}</button>
                  <button onClick={(e) => handleDeleteMateria(mat, e)} className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded-lg"><FiTrash2 size={16} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}