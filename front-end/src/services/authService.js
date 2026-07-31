// src/services/authService.js
import { api } from './api';

export const authService = {
  /**
   * Realiza o cadastro de um novo usuário.
   */
  cadastrar: async (dadosUsuario) => {
    return await api.post('/autenticacao/cadastro', dadosUsuario);
  },

  /**
   * Realiza a validação de login.
   */
  logar: async (credenciais) => {
    return await api.post('/autenticacao/login', credenciais);
  },

  /**
   * Atualiza a flag do onboarding finalizado no banco.
   */
  finalizarOnboarding: async (userId) => {
    return await api.put(`/autenticacao/completar-onboarding/${userId}`);
  }
};