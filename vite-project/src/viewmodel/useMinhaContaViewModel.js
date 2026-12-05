import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ehSemConexao, MENSAGEM_SEM_CONEXAO } from '../model/api/httpClient.js';
import { STATUS_PEDIDO } from '../model/constants/pedidos.js';
import { iniciais, ocultarCpf, ocultarTelefone } from '../model/entities/cliente.js';
import { composicaoDoCombo } from '../model/entities/combo.js';
import {
  formatarDataHora,
  formatarItens,
  rotuloModalidade,
  rotuloPagamentoTotem,
  rotuloStatus,
} from '../model/entities/pedido.js';
import { buscarResumo, listarPedidos } from '../model/services/clienteService.js';
import { useCarrinho } from './contexts/CarrinhoContext.jsx';
import { useCheckout } from './contexts/CheckoutContext.jsx';
import { useInatividade } from './useInatividade.js';

const TEMPO_INATIVIDADE_MS = 30000;
const MENSAGEM_ERRO = 'Não foi possível carregar sua conta.';

function situacaoDosPontos(status) {
  if (status === STATUS_PEDIDO.CANCELADO) return 'cancelado';
  if (status === STATUS_PEDIDO.PENDENTE) return 'a receber';
  return 'creditado';
}

function paraExibicao(pedido) {
  const itens = [
    ...(pedido.combos ?? []).map(combo => ({
      nome: `${combo.nome} (${composicaoDoCombo(combo)})`,
      quantidade: combo.quantidade,
    })),
    ...(pedido.itens ?? []).map(item => ({
      nome: (item.produto?.nome ?? item.nome) + (item.recompensa ? ' (resgate)' : ''),
      quantidade: item.quantidade,
    })),
  ];
  return {
    id: pedido.idPedido,
    data: formatarDataHora(pedido.dataHora),
    status: pedido.statusPedido,
    rotuloStatus: rotuloStatus(pedido.statusPedido),
    formaPagamento: rotuloPagamentoTotem(pedido.formaPagamento),
    modalidade: rotuloModalidade(pedido.modalidade),
    itens: formatarItens(itens),
    valorTotal: pedido.valorTotal,
    pontos: pedido.pontosGerados ?? 0,
    pontosGastos: pedido.pontosGastos ?? 0,
    situacaoPontos: situacaoDosPontos(pedido.statusPedido),
  };
}

export function useMinhaContaViewModel() {
  const navigate = useNavigate();
  const { limpar } = useCarrinho();
  const { cliente, identificar, reiniciar } = useCheckout();
  const idUsuario = cliente?.idUsuario;

  const [conta, setConta] = useState({ status: 'loading', resumo: null, pedidos: [], error: null });
  const [tentativa, setTentativa] = useState(0);
  // Ao sair, o cliente some antes de a navegação terminar: não pode mandar para o CPF.
  const saindo = useRef(false);

  useInatividade(TEMPO_INATIVIDADE_MS, () => navigate('/totem/inicio', { replace: true }));

  useEffect(() => {
    if (!idUsuario && !saindo.current) navigate('/totem/identificacao', { replace: true });
  }, [idUsuario, navigate]);

  useEffect(() => {
    if (!idUsuario) return;
    let cancelado = false;

    Promise.all([buscarResumo(idUsuario), listarPedidos(idUsuario)])
      .then(([resumo, pedidos]) => {
        if (cancelado) return;
        setConta({ status: 'success', resumo, pedidos: pedidos.map(paraExibicao), error: null });
        identificar(atual => (atual ? { ...atual, pontos: resumo.pontosAcumulados ?? 0 } : atual));
      })
      .catch(erro => {
        if (cancelado) return;
        setConta({
          status: 'error',
          resumo: null,
          pedidos: [],
          error: ehSemConexao(erro) ? MENSAGEM_SEM_CONEXAO : MENSAGEM_ERRO,
        });
      });

    return () => {
      cancelado = true;
    };
  }, [idUsuario, tentativa, identificar]);

  return {
    nome: cliente?.nome ?? '',
    iniciais: iniciais(cliente?.nome),
    cpf: ocultarCpf(cliente?.cpf),
    telefone: ocultarTelefone(cliente?.telefone),
    status: conta.status,
    erro: conta.error,
    pontos: conta.resumo?.pontosAcumulados ?? cliente?.pontos ?? 0,
    quantidadePedidos: conta.resumo?.quantidadePedidos ?? 0,
    totalGasto: conta.resumo?.totalGasto ?? 0,
    pedidos: conta.pedidos,
    recarregar: () => {
      setConta(anterior => ({ ...anterior, status: 'loading', error: null }));
      setTentativa(anterior => anterior + 1);
    },
    voltar: () => navigate('/totem/cardapio'),
    trocarPontos: () => navigate('/totem/recompensas'),
    sair: () => {
      saindo.current = true;
      reiniciar();
      limpar();
      navigate('/totem/inicio', { replace: true });
    },
  };
}
