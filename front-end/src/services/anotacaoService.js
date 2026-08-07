import { api } from './api';

export const anotacaoService = {
  /**
   * Cria uma anotação atrelada ao usuário.
   */
  criar: async (userId, dados) => {
    const response = await api.post(`/anotacoes/usuario/${userId}`, dados);
    return response?.data !== undefined ? response.data : response;
  },

  /**
   * Busca todas as anotações do usuário logado.
   */
  listarPorUsuario: async (userId) => {
    const response = await api.get(`/anotacoes/usuario/${userId}`);
    return response?.data !== undefined ? response.data : response;
  },

  /**
   * Edita os dados de uma anotação existente.
   */
  editar: async (anotacaoId, dadosAtualizados) => {
    const response = await api.put(`/anotacoes/${anotacaoId}`, dadosAtualizados);
    return response?.data !== undefined ? response.data : response;
  },

  /**
   * Alterna o status de fixada (favorita).
   */
  toggleFixar: async (anotacaoId) => {
    const response = await api.patch(`/anotacoes/${anotacaoId}/fixar`);
    return response?.data !== undefined ? response.data : response;
  },

  /**
   * Exclui uma anotação do sistema.
   */
  excluir: async (anotacaoId) => {
    const response = await api.delete(`/anotacoes/${anotacaoId}`);
    return response?.data !== undefined ? response.data : response;
  }
};