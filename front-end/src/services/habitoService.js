// src/services/habitoService.js
import { api } from './api';

export const habitoService = {
  /**
   * Cria um novo hábito vinculado ao usuário logado.
   */
  criar: async (dados) => {
    return await api.post('/habitos', dados);
  },

  /**
   * Busca todos os hábitos salvos de um usuário específico.
   */
  listarPorUsuario: async (usuarioId) => {
    return await api.get(`/habitos/usuario/${usuarioId}`);
  },

  /**
   * Marca ou desmarca a bolinha verde de um dia específico (Histórico/Streaks).
   * @param {string} dataFormatada - Formato "YYYY-MM-DD"
   */
  alternarDia: async (habitoId, dataFormatada) => {
    return await api.put(`/habitos/${habitoId}/toggle`, { data: dataFormatada });
  },

  /**
   * Atualiza nome e frequência de um hábito.
   */
  editar: async (habitoId, dadosAtualizados) => {
    return await api.put(`/habitos/${habitoId}`, dadosAtualizados);
  },

  /**
   * Deleta permanentemente um hábito do sistema.
   */
  excluir: async (habitoId) => {
    return await api.delete(`/habitos/${habitoId}`);
  }
};