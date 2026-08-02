// src/services/metaService.js
import { api } from './api';

export const metaService = {
  /**
   * Cria uma meta completa atrelada ao usuário de uma única vez.
   */
  criar: async (dados) => {
    const response = await api.post('/metas', dados);
    return response?.data !== undefined ? response.data : response;
  },

  /**
   * Busca todas as metas do usuário logado.
   */
  listarPorUsuario: async (usuarioId) => {
    const response = await api.get(`/metas/usuario/${usuarioId}`);
    return response?.data !== undefined ? response.data : response;
  },

  /**
   * Edita os dados completos da meta (Nome, Já realizado, Meta Total, Unidade, Prazo).
   */
  editar: async (metaId, dadosAtualizados) => {
    const response = await api.put(`/metas/${metaId}`, dadosAtualizados);
    return response?.data !== undefined ? response.data : response;
  },

  /**
   * Exclui uma meta do sistema.
   */
  excluir: async (metaId) => {
    const response = await api.delete(`/metas/${metaId}`);
    return response?.data !== undefined ? response.data : response;
  }
};