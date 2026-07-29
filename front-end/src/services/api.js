const API_URL = 'http://localhost:8080/api/autenticacao';

export const cadastrar = async (dados) => {
  const resposta = await fetch(`${API_URL}/cadastro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });
  if (!resposta.ok) throw new Error(await resposta.text());
  return resposta.json();
};

export const logar = async (credenciais) => {
  const resposta = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credenciais),
  });
  if (!resposta.ok) throw new Error(await resposta.text());
  return resposta.json();
};

// 🌟 NOVA FUNÇÃO: Atualiza o status no banco de dados
export const finalizarOnboarding = async (userId) => {
  const resposta = await fetch(`${API_URL}/completar-onboarding/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' }
  });
  if (!resposta.ok) throw new Error(await resposta.text());
  return resposta.json();
};