import { httpClient } from '../api/httpClient.js';
import { MODALIDADE_TOTEM } from '../constants/pedidos.js';

/**
 * POST /pedidos. Envia só os itens (idProduto e quantidade), os combos (idCombo e quantidade), as recompensas trocadas por
 * pontos (idRecompensa e quantidade) e os dados do pedido: preço, total, pontos, pontos
 * gastos, status e data são calculados pela API. Sem idUsuario, o pedido não gera pontos
 * e não pode ter recompensas.
 */
export async function criar({ idUsuario, modalidade, formaPagamento, observacoes, itens, recompensas = [], combos = [] }) {
  const corpo = {
    idUsuario: idUsuario ?? null,
    modalidade: modalidade ?? MODALIDADE_TOTEM,
    formaPagamento,
    observacoes: observacoes?.trim() || null,
    itens: itens.map(item => ({
      idProduto: item.produto.idProduto,
      quantidade: item.quantidade,
    })),
    combos: combos.map(item => ({
      idCombo: item.combo.idCombo,
      quantidade: item.quantidade,
    })),
    recompensas: recompensas.map(item => ({
      idRecompensa: item.recompensa.idRecompensa,
      quantidade: item.quantidade,
    })),
  };

  const resposta = await httpClient.post('/pedidos', corpo);
  return resposta.data;
}
