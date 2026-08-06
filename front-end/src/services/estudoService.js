import { api } from './api';

export const estudoService = {
  criar: async (dados) => {
    const response = await api.post('/registros', dados);
    return response?.data !== undefined ? response.data : response;
  },
  listarPorUsuario: async (usuarioId) => {
    const response = await api.get(`/registros/usuario/${usuarioId}`);
    return response?.data !== undefined ? response.data : response;
  }
};