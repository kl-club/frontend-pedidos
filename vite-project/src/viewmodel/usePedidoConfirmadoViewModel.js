import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { STATUS_PEDIDO } from '../model/constants/pedidos.js';
import { composicaoDoCombo } from '../model/entities/combo.js';
import { rotuloPagamentoTotem } from '../model/entities/pedido.js';
import { useCheckout } from './contexts/CheckoutContext.jsx';

const TEMPO_REINICIO_MS = 15000;
const ATRASO_IMPRESSAO_MS = 600;
const EVENTOS_INTERACAO = ['pointerdown', 'keydown', 'wheel', 'touchstart'];

export function usePedidoConfirmadoViewModel() {
  const navigate = useNavigate();
  const { pedido, pontosDoPedido, reiniciar } = useCheckout();
  const [imprimindo, setImprimindo] = useState(true);

  function novoPedido() {
    reiniciar();
    navigate('/totem/inicio', { replace: true });
  }

  function imprimir() {
    setImprimindo(true);
    window.print();
    setImprimindo(false);
  }

  useEffect(() => {
    if (!pedido) return;
    const temporizador = setTimeout(imprimir, ATRASO_IMPRESSAO_MS);
    return () => clearTimeout(temporizador);
  }, [pedido]);

  useEffect(() => {
    if (!pedido) {
      navigate('/totem/inicio', { replace: true });
      return;
    }

    let temporizador = setTimeout(novoPedido, TEMPO_REINICIO_MS);

    function reiniciarContagem() {
      clearTimeout(temporizador);
      temporizador = setTimeout(novoPedido, TEMPO_REINICIO_MS);
    }

    EVENTOS_INTERACAO.forEach(evento => window.addEventListener(evento, reiniciarContagem));

    return () => {
      clearTimeout(temporizador);
      EVENTOS_INTERACAO.forEach(evento => window.removeEventListener(evento, reiniciarContagem));
    };
  }, [pedido]);

  // Os combos entram no resumo antes dos itens avulsos, com a composição embaixo do nome.
  const itens = [
    ...(pedido?.combos ?? []).map(combo => ({
      idProduto: `combo-${combo.idCombo}`,
      nome: combo.nome,
      detalhe: composicaoDoCombo(combo),
      quantidade: combo.quantidade,
      valorTotal: combo.valorTotal,
    })),
    ...(pedido?.itens ?? []),
  ];
  const quantidadeItens = itens.reduce((soma, item) => soma + item.quantidade, 0);
  // Pedido em DINHEIRO nasce PENDENTE: ainda falta pagar no balcão.
  const pagarNoBalcao = pedido?.statusPedido === STATUS_PEDIDO.PENDENTE;
  const rotuloForma = rotuloPagamentoTotem(pedido?.formaPagamento);
  const prefixoTotal = pagarNoBalcao ? 'Total a pagar' : 'Total Pago';

  return {
    pedido,
    itens,
    quantidadeItens,
    pagarNoBalcao,
    rotuloTotal: rotuloForma ? `${prefixoTotal} (${rotuloForma})` : prefixoTotal,
    pontos: pontosDoPedido,
    pontosGastos: pedido?.pontosGastos ?? 0,
    imprimindo,
    imprimir,
    novoPedido,
  };
}
