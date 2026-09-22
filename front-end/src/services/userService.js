import { api } from './api';

export const userService = {
  // 1. Atualizar dados básicos do perfil (Nome, Curso, objetivo)
  atualizarPerfil: async (id, dados) => {
    const response = await api.put(`/usuarios/${id}`, dados);
    return response?.data !== undefined ? response.data : response;
  },

  // 2. Alterar a senha de acesso
  alterarSenha: async (id, senhas) => {
    const response = await api.put(`/usuarios/${id}/senha`, senhas);
    return response?.data !== undefined ? response.data : response;
  },

  // 3. Excluir a conta e todos os dados do banco
  excluirConta: async (id) => {
    const response = await api.delete(`/usuarios/${id}`);
    return response?.data !== undefined ? response.data : response;
  }
};