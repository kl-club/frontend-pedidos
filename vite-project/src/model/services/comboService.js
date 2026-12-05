import { httpClient } from '../api/httpClient.js';
import { comboDisponivel } from '../entities/combo.js';

/**
 * Combos que o cardápio exibe: os ativos de categoria ativa, com os indisponíveis no fim
 * (a API marca `disponivel: false` quando algum produto do combo está indisponível).
 */
export async function listarCombosDoCardapio(idCategoria) {
  const params = { ativo: true };
  if (idCategoria !== undefined) params.categoria = idCategoria;
  const resposta = await httpClient.get('/combos', { params });
  const visiveis = resposta.data.filter(combo => combo.categoria?.ativo === true);
  return [...visiveis.filter(comboDisponivel), ...visiveis.filter(combo => !comboDisponivel(combo))];
}

// Todos os combos, sem filtro: usado para descobrir quais combos do carrinho a API recusou.
export async function listarTodosCombos() {
  const resposta = await httpClient.get('/combos');
  return resposta.data;
}
