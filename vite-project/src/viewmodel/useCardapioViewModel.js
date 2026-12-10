import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ehSemConexao, MENSAGEM_SEM_CONEXAO } from '../model/api/httpClient.js';
import {
  listarCategoriasAtivas,
  listarProdutosDoCardapio,
} from '../model/services/cardapioService.js';
import { comboDisponivel } from '../model/entities/combo.js';
import { formatarMoeda } from '../model/entities/pedido.js';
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
  // Vindo de "Trocar Pontos" pelo menu de categorias, o cardápio abre na categoria clicada.
  const { state: estadoDaRota } = useLocation();
  const [categoriaSelecionadaId, setCategoriaSelecionadaId] = useState(estadoDaRota?.idCategoria);
  const [busca, setBusca] = useState('');
  const [tentativa, setTentativa] = useState(0);
  // Último acontecimento a anunciar ao leitor de tela: troca de categoria, busca ou item adicionado.
  // Chegando já numa categoria (vindo de "Trocar Pontos"), ela também é anunciada.
  const [evento, setEvento] = useState(estadoDaRota?.idCategoria !== undefined ? { tipo: 'categoria' } : null);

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
    setEvento({ tipo: 'categoria' });
  }

  function definirBusca(texto) {
    setBusca(texto);
    setEvento({ tipo: 'busca' });
  }

  function adicionarAoCarrinho(produto) {
    carrinho.adicionar(produto);
    setEvento({ tipo: 'item', nome: produto.nome });
  }

  function adicionarComboAoCarrinho(combo) {
    carrinho.adicionarCombo(combo);
    setEvento({ tipo: 'item', nome: combo.nome });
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

  // Texto da região viva (só para leitor de tela). Muda a cada evento, então o leitor sempre o anuncia.
  const itens = n => (n === 1 ? '1 item' : `${n} itens`);
  let anuncio = '';
  if (evento?.tipo === 'item') {
    anuncio = `${evento.nome} adicionado. Sacola: ${itens(carrinho.quantidadeTotal)}, ${formatarMoeda(carrinho.valorTotal)}`;
  } else if (evento && produtos.status === 'success') {
    const nomeCategoria = categorias.data.find(c => c.idCategoria === categoriaSelecionadaId)?.nome ?? 'Todos';
    anuncio = evento.tipo === 'busca' && textoBusca
      ? `${itens(produtosFiltrados.length)} encontrados para "${busca.trim()}"`
      : `${nomeCategoria}: ${itens(produtosFiltrados.length)}`;
  }

  return {
    categorias,
    produtos: { ...produtos, data: produtosFiltrados },
    categoriaSelecionadaId,
    selecionarCategoria,
    busca,
    definirBusca,
    adicionarAoCarrinho,
    adicionarComboAoCarrinho,
    anuncio,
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
