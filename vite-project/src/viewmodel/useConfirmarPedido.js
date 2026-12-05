import { useNavigate } from 'react-router-dom';
import { ehSemConexao, MENSAGEM_SEM_CONEXAO } from '../model/api/httpClient.js';
import {
  CODIGO_PONTOS_INSUFICIENTES,
  CODIGOS_ERRO_COMBO,
  CODIGOS_ERRO_ITEM,
  CODIGOS_ERRO_RECOMPENSA,
} from '../model/constants/pedidos.js';
import { comboDisponivel } from '../model/entities/combo.js';
import { estaDisponivel } from '../model/entities/produto.js';
import { estaResgatavel } from '../model/entities/recompensa.js';
import { listarTodosProdutos } from '../model/services/cardapioService.js';
import { consultarPontos } from '../model/services/clienteService.js';
import { listarTodosCombos } from '../model/services/comboService.js';
import { criar } from '../model/services/pedidoService.js';
import { listarRecompensasAtivas } from '../model/services/recompensaService.js';
import { useCarrinho } from './contexts/CarrinhoContext.jsx';
import { useCheckout } from './contexts/CheckoutContext.jsx';

export const MENSAGEM_ERRO_PEDIDO = 'Não foi possível registrar o pedido.';
export const MENSAGEM_VARIOS_INDISPONIVEIS =
  'Alguns produtos ficaram indisponíveis. Remova os itens destacados para continuar.';

/**
 * Cria o pedido com o carrinho atual. Usado pela maquininha (depois da cobrança) e
 * pelo Dinheiro (direto da tela de pagamento).
 *
 * Retorna null quando o fluxo seguiu para outra tela (confirmação ou carrinho) e a
 * mensagem de erro quando a tela atual deve mostrar a falha.
 */
export function useConfirmarPedido() {
  const navigate = useNavigate();
  const carrinho = useCarrinho();
  const { cliente, identificar, modalidade, concluir } = useCheckout();

  // A API informa só o primeiro produto recusado, no texto. Para marcar todos, o
  // front consulta os produtos de novo e compara com o carrinho.
  async function marcarItensRecusados(mensagemDaApi) {
    let ids = [];
    try {
      const produtos = await listarTodosProdutos();
      const porId = new Map(produtos.map(produto => [produto.idProduto, produto]));
      ids = carrinho.itens
        .map(item => item.produto.idProduto)
        .filter(id => !estaDisponivel(porId.get(id)));
    } catch {
      // Sem a reconsulta, nenhum item é marcado: fica só a faixa com a mensagem da API.
    }
    const mensagem = ids.length >= 2 ? MENSAGEM_VARIOS_INDISPONIVEIS : mensagemDaApi;
    carrinho.marcarIndisponiveis(ids, mensagem);
  }

  // A API recusou uma recompensa (inativa, produto indisponível ou inexistente): o front consulta
  // as recompensas de novo e deixa no carrinho só as que ainda podem ser trocadas.
  // Retorna true quando o carrinho ficou vazio (só havia recompensas recusadas).
  async function descartarRecompensasRecusadas(mensagemDaApi) {
    let restantes = carrinho.recompensas.length;
    try {
      const atuais = await listarRecompensasAtivas();
      const idsValidos = atuais.filter(estaResgatavel).map(recompensa => recompensa.idRecompensa);
      carrinho.manterRecompensas(idsValidos);
      restantes = carrinho.recompensas.filter(item =>
        idsValidos.includes(item.recompensa.idRecompensa)
      ).length;
    } catch {
      // Sem a reconsulta, o carrinho fica como está e a faixa mostra a mensagem da API.
    }
    carrinho.avisar(mensagemDaApi);
    return carrinho.itens.length === 0 && carrinho.combos.length === 0 && restantes === 0;
  }

  // O pedido gastou pontos ou o saldo mudou fora do totem: busca o saldo real da API.
  async function atualizarSaldo() {
    if (!cliente?.idUsuario) return;
    try {
      const pontos = await consultarPontos(cliente.idUsuario);
      identificar(atual => (atual ? { ...atual, pontos } : atual));
    } catch {
      // O saldo é recarregado ao abrir Minha Conta ou Trocar Pontos.
    }
  }

  // Como nos produtos: a API informa só o primeiro combo recusado, então o front reconsulta.
  async function marcarCombosRecusados(mensagemDaApi) {
    let ids = [];
    try {
      const combos = await listarTodosCombos();
      const porId = new Map(combos.map(combo => [combo.idCombo, combo]));
      ids = carrinho.combos
        .map(item => item.combo.idCombo)
        .filter(id => !comboDisponivel(porId.get(id)));
    } catch {
      // Sem a reconsulta, nenhum combo é marcado: fica só a faixa com a mensagem da API.
    }
    carrinho.marcarCombosIndisponiveis(ids, mensagemDaApi);
  }

  async function confirmar(formaPagamento) {
    try {
      const pedido = await criar({
        idUsuario: cliente?.idUsuario,
        modalidade,
        formaPagamento,
        observacoes: carrinho.observacao,
        itens: carrinho.itens,
        combos: carrinho.combos,
        recompensas: carrinho.recompensas,
      });
      const pontos = cliente ? (pedido.pontosGerados ?? carrinho.pontosTotal) : 0;
      concluir(pedido, pontos);
      navigate('/totem/confirmado', { replace: true });
      carrinho.limpar();
      if (pedido.pontosGastos > 0) await atualizarSaldo();
      return null;
    } catch (erro) {
      if (CODIGOS_ERRO_ITEM.includes(erro?.codigo)) {
        await marcarItensRecusados(erro.message);
        navigate('/totem/carrinho', { replace: true });
        return null;
      }
      if (CODIGOS_ERRO_COMBO.includes(erro?.codigo)) {
        await marcarCombosRecusados(erro.message);
        navigate('/totem/carrinho', { replace: true });
        return null;
      }
      if (CODIGOS_ERRO_RECOMPENSA.includes(erro?.codigo)) {
        const carrinhoVazio = await descartarRecompensasRecusadas(erro.message);
        // Sem nada no carrinho, a tela de pagamento não deixa ficar: o aviso aparece em Trocar Pontos.
        navigate(carrinhoVazio ? '/totem/recompensas' : '/totem/carrinho', { replace: true });
        return null;
      }
      if (erro?.codigo === CODIGO_PONTOS_INSUFICIENTES) {
        await atualizarSaldo();
        carrinho.avisar(erro.message);
        navigate('/totem/carrinho', { replace: true });
        return null;
      }
      return ehSemConexao(erro) ? MENSAGEM_SEM_CONEXAO : MENSAGEM_ERRO_PEDIDO;
    }
  }

  return confirmar;
}
