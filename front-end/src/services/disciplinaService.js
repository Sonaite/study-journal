import { api } from './api';

export const disciplinaService = {
  criar: async (dados) => {
    const response = await api.post('/disciplinas', dados);
    return response?.data !== undefined ? response.data : response;
  },
  listarPorUsuario: async (usuarioId) => {
    const response = await api.get(`/disciplinas/usuario/${usuarioId}`);
    return response?.data !== undefined ? response.data : response;
  },
  editar: async (id, dadosAtualizados) => {
    const response = await api.put(`/disciplinas/${id}`, dadosAtualizados);
    return response?.data !== undefined ? response.data : response;
  },
  excluir: async (id) => {
    const response = await api.delete(`/disciplinas/${id}`);
    return response?.data !== undefined ? response.data : response;
  }
};