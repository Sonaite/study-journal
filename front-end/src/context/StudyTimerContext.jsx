import { createContext, useContext, useEffect, useRef, useState } from 'react';

const StudyTimerContext = createContext(null);

export function StudyTimerProvider({ children }) {
  const [disciplinaIdSelecionada, setDisciplinaIdSelecionada] = useState('');
  const [isAtivo, setIsAtivo] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [metaSegundos, setMetaSegundos] = useState(0);
  const [metaInputMinutos, setMetaInputMinutos] = useState('');
  const [alarmeTocou, setAlarmeTocou] = useState(false);
  const [isFinalizando, setIsFinalizando] = useState(false);
  const [dificuldade, setDificuldade] = useState('Normal');
  const audioRef = useRef(null);

  useEffect(() => {
    if (!isAtivo) return undefined;

    const intervalo = setInterval(() => {
      setSegundos(seg => seg + 1);
    }, 1000);

    return () => clearInterval(intervalo);
  }, [isAtivo]);

  useEffect(() => {
    if (isAtivo && metaSegundos > 0 && segundos >= metaSegundos) {
      setIsAtivo(false);
      setAlarmeTocou(true);
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(e => console.log("Áudio bloqueado", e));
      }
    }
  }, [segundos, metaSegundos, isAtivo]);

  const iniciarCronometro = () => {
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }).catch(e => console.log("Áudio silencioso falhou", e));
    }
    setIsAtivo(true);
  };

  const resetarSessao = () => {
    setIsAtivo(false);
    setSegundos(0);
    setMetaSegundos(0);
    setMetaInputMinutos('');
    setAlarmeTocou(false);
    setIsFinalizando(false);
    setDificuldade('Normal');
  };

  return (
    <StudyTimerContext.Provider value={{
      disciplinaIdSelecionada,
      setDisciplinaIdSelecionada,
      isAtivo,
      setIsAtivo,
      segundos,
      setSegundos,
      metaSegundos,
      setMetaSegundos,
      metaInputMinutos,
      setMetaInputMinutos,
      alarmeTocou,
      setAlarmeTocou,
      isFinalizando,
      setIsFinalizando,
      dificuldade,
      setDificuldade,
      iniciarCronometro,
      resetarSessao
    }}>
      <audio
        ref={audioRef}
        src="https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg"
        preload="auto"
      />
      {children}
    </StudyTimerContext.Provider>
  );
}

export function useStudyTimer() {
  const context = useContext(StudyTimerContext);
  if (!context) {
    throw new Error('useStudyTimer must be used within a StudyTimerProvider');
  }
  return context;
}
