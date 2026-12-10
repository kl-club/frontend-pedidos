import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ehSemConexao, MENSAGEM_SEM_CONEXAO } from '../model/api/httpClient.js';
import { primeiroNome } from '../model/entities/cliente.js';
import {
  agruparPorCusto,
  estaResgatavel,
  iconeDaRecompensa,
  pontosDaRecompensa,
} from '../model/entities/recompensa.js';
import { listarCategoriasAtivas } from '../model/services/cardapioService.js';
import { consultarPontos } from '../model/services/clienteService.js';
import { listarRecompensasAtivas } from '../model/services/recompensaService.js';
import { useCarrinho } from './contexts/CarrinhoContext.jsx';
import { useCheckout } from './contexts/CheckoutContext.jsx';

const MENSAGEM_ERRO = 'Não foi possível carregar as recompensas.';

export function useTrocaPontosViewModel() {
  const navigate = useNavigate();
  const carrinho = useCarrinho();
  const { cliente, identificar, modalidade } = useCheckout();

  const [categorias, setCategorias] = useState([]);
  const [catalogo, setCatalogo] = useState({ status: 'loading', recompensas: [], error: null });
  const [tentativa, setTentativa] = useState(0);
  const idUsuario = cliente?.idUsuario;

  useEffect(() => {
    let cancelado = false;
    listarCategoriasAtivas()
      .then(dados => !cancelado && setCategorias(dados))
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    let cancelado = false;
    listarRecompensasAtivas()
      .then(recompensas => !cancelado && setCatalogo({ status: 'success', recompensas, error: null }))
      .catch(erro => {
        if (cancelado) return;
        setCatalogo({
          status: 'error',
          recompensas: [],
          error: ehSemConexao(erro) ? MENSAGEM_SEM_CONEXAO : MENSAGEM_ERRO,
        });
      });
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  useEffect(() => {
    if (!idUsuario) return;
    let cancelado = false;
    consultarPontos(idUsuario)
      .then(pontos => !cancelado && identificar(atual => (atual ? { ...atual, pontos } : atual)))
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, [idUsuario, identificar]);

  // O saldo da API ainda não desconta o que está no carrinho: a pessoa só pode
  // resgatar até o que sobra depois das recompensas que já escolheu.
  const saldo = cliente?.pontos ?? 0;
  const saldoDisponivel = saldo - carrinho.pontosGastos;

  const faixas = agruparPorCusto(catalogo.recompensas).map(faixa => {
    const recompensas = faixa.recompensas.map(recompensa => {
      const indisponivel = !estaResgatavel(recompensa);
      const semSaldo = pontosDaRecompensa(recompensa) > saldoDisponivel;
      return {
        ...recompensa,
        icone: iconeDaRecompensa(recompensa),
        indisponivel,
        semSaldo,
        bloqueada: !cliente || indisponivel || semSaldo,
        noCarrinho:
          carrinho.recompensas.find(item => item.recompensa.idRecompensa === recompensa.idRecompensa)
            ?.quantidade ?? 0,
      };
    });
    return { pontos: faixa.pontos, recompensas, bloqueada: recompensas.every(item => item.bloqueada) };
  });

  return {
    identificado: Boolean(cliente),
    nomeCliente: primeiroNome(cliente?.nome),
    saldo,
    saldoDisponivel,
    pontosNoCarrinho: carrinho.pontosGastos,
    modalidade,
    categorias,
    carregando: catalogo.status === 'loading',
    erro: catalogo.error,
    semRecompensas: catalogo.status === 'success' && faixas.length === 0,
    faixas,
    resgatar: carrinho.adicionarRecompensa,
    aviso: carrinho.aviso,
    fecharAviso: carrinho.fecharAviso,
    recarregar: () => {
      setCatalogo({ status: 'loading', recompensas: [], error: null });
      setTentativa(anterior => anterior + 1);
    },
    quantidadeNoCarrinho: carrinho.quantidadeTotal,
    valorTotalCarrinho: carrinho.valorTotal,
    irParaCardapio: () => navigate('/totem/cardapio'),
    // Categoria clicada no menu lateral: o cardápio abre já nela (undefined = "Todos").
    abrirCategoria: idCategoria => navigate('/totem/cardapio', { state: { idCategoria } }),
    irParaCarrinho: () => navigate('/totem/carrinho'),
    irParaIdentificacao: () => navigate('/totem/identificacao'),
    irParaConta: () => navigate(cliente ? '/totem/conta' : '/totem/identificacao'),
  };
}
