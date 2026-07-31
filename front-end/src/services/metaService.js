// src/services/metaService.js
import { api } from './api';

export const metaService = {
  /**
   * Cria uma meta básica atrelada ao usuário.
   */
  criar: async (dados) => {
    return await api.post('/metas', dados);
  },

  /**
   * Busca todas as metas do usuário logado.
   */
  listarPorUsuario: async (usuarioId) => {
    return await api.get(`/metas/usuario/${usuarioId}`);
  },

  /**
   * Edita os dados completos da meta (Nome, Já realizado, Meta Total, Unidade, Prazo).
   */
  editar: async (metaId, dadosAtualizados) => {
    return await api.put(`/metas/${metaId}`, dadosAtualizados);
  },

  /**
   * Exclui uma meta do sistema.
   */
  excluir: async (metaId) => {
    return await api.delete(`/metas/${metaId}`);
  }
};