// src/components/EditorGoogleDocs.jsx
import React from 'react';
import { 
  FiBold, FiItalic, FiUnderline, FiAlignLeft, 
  FiAlignCenter, FiAlignRight, FiList 
} from 'react-icons/fi';

// Importações do TipTap (com chaves para não dar tela branca!)
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Underline } from '@tiptap/extension-underline';
import { TextAlign } from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';

export default function EditorGoogleDocs({ conteudo, setConteudo }) {
  // Configuração do motor do TipTap
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TextStyle, 
      Color, 
      Highlight.configure({ multicolor: true }), 
    ],
    content: conteudo,
    // Atualiza o estado da tela "pai" sempre que digitar algo
    onUpdate: ({ editor }) => {
      setConteudo(editor.getHTML());
    },
    editorProps: {
      attributes: {
        // As classes [&_h1] forçam o Tailwind a respeitar o tamanho dos títulos e as bolinhas das listas
        class: 'focus:outline-none min-h-[250px] p-4 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:text-xl [&_h3]:font-bold [&_ul]:list-disc [&_ul]:ml-5 [&_ol]:list-decimal [&_ol]:ml-5',
      },
    },
  });

  if (!editor) return null;

  // Componente interno apenas para padronizar os botões da barra
  const BotaoMenu = ({ onClick, isActive, children, title }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded-md transition-colors ${
        isActive 
          ? 'bg-brand-lightBlue/20 text-brand-lightBlue dark:bg-blue-900/50' 
          : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="flex flex-col border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-brand-cardDark">
      
      {/* BARRA DE FERRAMENTAS */}
      <div className="flex flex-wrap items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
        
        {/* Tamanho da Fonte (H1, H2, H3) */}
        <select
          onChange={(e) => {
            const value = e.target.value;
            if (value === 'p') editor.chain().focus().setParagraph().run();
            else editor.chain().focus().toggleHeading({ level: parseInt(value) }).run();
          }}
          value={
            editor.isActive('heading', { level: 1 }) ? '1' :
            editor.isActive('heading', { level: 2 }) ? '2' :
            editor.isActive('heading', { level: 3 }) ? '3' : 'p'
          }
          className="bg-transparent border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 rounded focus:ring-0 cursor-pointer py-1"
          title="Tamanho da Fonte"
        >
          <option value="p">Texto Normal</option>
          <option value="1">Título 1 (Grande)</option>
          <option value="2">Título 2 (Médio)</option>
          <option value="3">Título 3 (Pequeno)</option>
        </select>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />

        {/* Estilos Básicos */}
        <BotaoMenu onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} title="Negrito">
          <FiBold size={16} />
        </BotaoMenu>
        <BotaoMenu onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} title="Itálico">
          <FiItalic size={16} />
        </BotaoMenu>
        <BotaoMenu onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} title="Sublinhado">
          <FiUnderline size={16} />
        </BotaoMenu>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />

        {/* Cores (Letra e Fundo) */}
        <div className="flex items-center gap-1" title="Cor da Letra">
          <span className="text-xs font-bold text-gray-500">A</span>
          <input
            type="color"
            onChange={e => editor.chain().focus().setColor(e.target.value).run()}
            value={editor.getAttributes('textStyle').color || '#000000'}
            className="w-6 h-6 p-0 border-0 rounded cursor-pointer bg-transparent"
          />
        </div>

        <div className="flex items-center gap-1" title="Cor de Fundo (Marcador)">
          <span className="text-xs font-bold text-gray-500 bg-yellow-200 px-1 rounded">ab</span>
          <input
            type="color"
            onChange={e => editor.chain().focus().setHighlight({ color: e.target.value }).run()}
            value={editor.getAttributes('highlight').color || '#ffffff'}
            className="w-6 h-6 p-0 border-0 rounded cursor-pointer bg-transparent"
          />
        </div>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />

        {/* Alinhamento */}
        <BotaoMenu onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} title="Alinhar à Esquerda">
          <FiAlignLeft size={16} />
        </BotaoMenu>
        <BotaoMenu onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} title="Centralizar">
          <FiAlignCenter size={16} />
        </BotaoMenu>
        <BotaoMenu onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} title="Alinhar à Direita">
          <FiAlignRight size={16} />
        </BotaoMenu>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />

        {/* Listas */}
        <BotaoMenu onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')} title="Lista">
          <FiList size={16} />
        </BotaoMenu>
      </div>

      {/* ÁREA DE DIGITAÇÃO */}
      <div className="flex-1 overflow-y-auto cursor-text bg-white dark:bg-brand-bgDark/20">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}