import Button from './Button';
import { FiAlertTriangle } from 'react-icons/fi';

export default function ModalConfirm({ isOpen, onClose, onConfirm, titulo = 'Confirmar Ação', mensagem = 'Tem certeza que deseja prosseguir?', zIndexClass = 'z-50' }) {
  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 ${zIndexClass} fade-in`}>
      <div className="bg-white dark:bg-brand-cardDark p-6 rounded-custom shadow-soft w-full max-w-sm border border-gray-100 dark:border-gray-800 space-y-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center gap-3 text-feedback-danger">
          <div className="p-2 bg-red-50 dark:bg-red-950/30 rounded-xl">
            <FiAlertTriangle size={24} />
          </div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{titulo}</h3>
        </div>
        
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
          {mensagem}
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>
            Confirmar Exclusão
          </Button>
        </div>
      </div>
    </div>
  );
}