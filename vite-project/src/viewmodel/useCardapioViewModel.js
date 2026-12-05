import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ehSemConexao, MENSAGEM_SEM_CONEXAO } from '../model/api/httpClient.js';
import {
  listarCategoriasAtivas,
  listarProdutosDoCardapio,
} from '../model/services/cardapioService.js';
import { comboDisponivel } from '../model/entities/combo.js';
import { estaDisponivel } from '../model/entities/produto.js';
import { listarCombosDoCardapio } from '../model/services/comboService.js';
import { useCarrinho } from './contexts/CarrinhoContext.jsx';
import { useCheckout } from './contexts/CheckoutContext.jsx';

const MENSAGEM_ERRO = 'Não foi possível carregar o cardápio.';
const BLOCO_INICIAL = { status: 'loading', data: [], error: null };

function mensagemDeErro(erro) {
  return ehSemConexao(erro) ? MENSAGEM_SEM_CONEXAO : MENSAGEM_ERRO;
}

export function useCardapioViewModel() {
  const navigate = useNavigate();
  const carrinho = useCarrinho();
  const { cliente, modalidade } = useCheckout();

  const [categorias, setCategorias] = useState(BLOCO_INICIAL);
  const [produtos, setProdutos] = useState(BLOCO_INICIAL);
  const [categoriaSelecionadaId, setCategoriaSelecionadaId] = useState(undefined);
  const [busca, setBusca] = useState('');
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;

    listarCategoriasAtivas()
      .then(dados => {
        if (!cancelado) setCategorias({ status: 'success', data: dados, error: null });
      })
      .catch(erro => {
        if (!cancelado) setCategorias({ status: 'error', data: [], error: mensagemDeErro(erro) });
      });

    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  useEffect(() => {
    let cancelado = false;

    // Combos antes dos produtos; os indisponíveis (de qualquer um dos dois) ficam no fim.
    Promise.all([
      listarProdutosDoCardapio(categoriaSelecionadaId),
      listarCombosDoCardapio(categoriaSelecionadaId),
    ])
      .then(([listaProdutos, listaCombos]) => {
        if (cancelado) return;
        const combos = listaCombos.map(combo => ({ tipo: 'combo', chave: `combo-${combo.idCombo}`, dados: combo }));
        const avulsos = listaProdutos.map(produto => ({
          tipo: 'produto',
          chave: `produto-${produto.idProduto}`,
          dados: produto,
        }));
        const dados = [
          ...combos.filter(item => comboDisponivel(item.dados)),
          ...avulsos.filter(item => estaDisponivel(item.dados)),
          ...avulsos.filter(item => !estaDisponivel(item.dados)),
          ...combos.filter(item => !comboDisponivel(item.dados)),
        ];
        setProdutos({ status: 'success', data: dados, error: null });
      })
      .catch(erro => {
        if (!cancelado) setProdutos({ status: 'error', data: [], error: mensagemDeErro(erro) });
      });

    return () => {
      cancelado = true;
    };
  }, [categoriaSelecionadaId, tentativa]);

  function marcarCarregando(definirBloco) {
    definirBloco(anterior => ({ ...anterior, status: 'loading', error: null }));
  }

  function selecionarCategoria(id) {
    if (id === categoriaSelecionadaId) return;
    marcarCarregando(setProdutos);
    setCategoriaSelecionadaId(id);
  }

  function recarregar() {
    marcarCarregando(setCategorias);
    marcarCarregando(setProdutos);
    setTentativa(anterior => anterior + 1);
  }

  function irParaInicio() {
    setBusca('');
    selecionarCategoria(undefined);
  }

  const textoBusca = busca.trim().toLowerCase();
  const produtosFiltrados = produtos.data.filter(item =>
    (item.dados.nome ?? '').toLowerCase().includes(textoBusca)
  );

  return {
    categorias,
    produtos: { ...produtos, data: produtosFiltrados },
    categoriaSelecionadaId,
    selecionarCategoria,
    busca,
    definirBusca: setBusca,
    adicionarAoCarrinho: carrinho.adicionar,
    adicionarComboAoCarrinho: carrinho.adicionarCombo,
    quantidadeNoCarrinho: carrinho.quantidadeTotal,
    valorTotalCarrinho: carrinho.valorTotal,
    modalidade,
    mostrarPontos: Boolean(cliente),
    saldoPontos: cliente?.pontos ?? 0,
    irParaCarrinho: () => navigate('/totem/carrinho'),
    irParaRecompensas: () => navigate('/totem/recompensas'),
    irParaConta: () => navigate(cliente ? '/totem/conta' : '/totem/identificacao'),
    irParaInicio,
    recarregar,
  };
}
