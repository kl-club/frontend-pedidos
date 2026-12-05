import { createContext, useContext, useState } from 'react';
import { pontosDaRecompensa } from '../../model/entities/recompensa.js';
import { pontosDoProduto, valorDoItem } from '../../model/entities/produto.js';

const CarrinhoContext = createContext(null);

export function CarrinhoProvider({ children }) {
  const [itens, setItens] = useState([]);
  // Recompensas trocadas por pontos: [{ recompensa, quantidade }]. Saem de graça e gastam pontos.
  const [recompensas, setRecompensas] = useState([]);
  // Combos: [{ combo, quantidade }], com o preço e os pontos definidos pelo admin.
  const [combos, setCombos] = useState([]);
  const [idsCombosIndisponiveis, setIdsCombosIndisponiveis] = useState([]);
  const [observacao, setObservacao] = useState('');
  // Itens que a API recusou no último pedido (indisponíveis ou inexistentes).
  // Ficam marcados até serem removidos, mesmo que a pessoa saia do carrinho.
  const [idsIndisponiveis, setIdsIndisponiveis] = useState([]);
  // Faixa de erro do carrinho, com o motivo da recusa.
  const [aviso, setAviso] = useState(null);

  // Após mudar os itens: sem nenhum item marcado, a faixa some.
  function aposMudarItens(idsRestantes, combosRestantes = idsCombosIndisponiveis) {
    if (idsRestantes.length === 0 && combosRestantes.length === 0) setAviso(null);
  }

  function adicionarCombo(combo) {
    setCombos(anterior => {
      const existe = anterior.some(item => item.combo.idCombo === combo.idCombo);
      if (!existe) return [...anterior, { combo, quantidade: 1 }];
      return anterior.map(item =>
        item.combo.idCombo === combo.idCombo ? { ...item, quantidade: item.quantidade + 1 } : item
      );
    });
    aposMudarItens(idsIndisponiveis);
  }

  function diminuirCombo(idCombo) {
    setCombos(anterior =>
      anterior
        .map(item => (item.combo.idCombo === idCombo ? { ...item, quantidade: item.quantidade - 1 } : item))
        .filter(item => item.quantidade > 0)
    );
    aposMudarItens(idsIndisponiveis);
  }

  function removerCombo(idCombo) {
    setCombos(anterior => anterior.filter(item => item.combo.idCombo !== idCombo));
    const restantes = idsCombosIndisponiveis.filter(id => id !== idCombo);
    setIdsCombosIndisponiveis(restantes);
    aposMudarItens(idsIndisponiveis, restantes);
  }

  function marcarCombosIndisponiveis(ids, mensagem) {
    setIdsCombosIndisponiveis(ids);
    setAviso(mensagem);
  }

  function adicionar(produto) {
    setItens(anterior => {
      const existe = anterior.some(item => item.produto.idProduto === produto.idProduto);
      if (!existe) return [...anterior, { produto, quantidade: 1 }];
      return anterior.map(item =>
        item.produto.idProduto === produto.idProduto
          ? { ...item, quantidade: item.quantidade + 1 }
          : item
      );
    });
    aposMudarItens(idsIndisponiveis);
  }

  function diminuir(idProduto) {
    setItens(anterior =>
      anterior
        .map(item =>
          item.produto.idProduto === idProduto ? { ...item, quantidade: item.quantidade - 1 } : item
        )
        .filter(item => item.quantidade > 0)
    );
    aposMudarItens(idsIndisponiveis);
  }

  function remover(idProduto) {
    setItens(anterior => anterior.filter(item => item.produto.idProduto !== idProduto));
    const idsRestantes = idsIndisponiveis.filter(id => id !== idProduto);
    setIdsIndisponiveis(idsRestantes);
    aposMudarItens(idsRestantes);
  }

  function adicionarRecompensa(recompensa) {
    setRecompensas(anterior => {
      const existe = anterior.some(item => item.recompensa.idRecompensa === recompensa.idRecompensa);
      if (!existe) return [...anterior, { recompensa, quantidade: 1 }];
      return anterior.map(item =>
        item.recompensa.idRecompensa === recompensa.idRecompensa
          ? { ...item, quantidade: item.quantidade + 1 }
          : item
      );
    });
  }

  function diminuirRecompensa(idRecompensa) {
    setRecompensas(anterior =>
      anterior
        .map(item =>
          item.recompensa.idRecompensa === idRecompensa ? { ...item, quantidade: item.quantidade - 1 } : item
        )
        .filter(item => item.quantidade > 0)
    );
  }

  function removerRecompensa(idRecompensa) {
    setRecompensas(anterior => anterior.filter(item => item.recompensa.idRecompensa !== idRecompensa));
  }

  // Depois de a API recusar uma recompensa: fica só o que ainda pode ser trocado.
  function manterRecompensas(idsValidos) {
    setRecompensas(anterior => anterior.filter(item => idsValidos.includes(item.recompensa.idRecompensa)));
  }

  function limpar() {
    setItens([]);
    setCombos([]);
    setIdsCombosIndisponiveis([]);
    setRecompensas([]);
    setObservacao('');
    setIdsIndisponiveis([]);
    setAviso(null);
  }

  function marcarIndisponiveis(ids, mensagem) {
    setIdsIndisponiveis(ids);
    setAviso(mensagem);
  }

  // Combo e produto têm os mesmos campos de preço e pontos (`preco` e `pontuacao`).
  const linhasPagas = [
    ...itens,
    ...combos.map(item => ({ produto: item.combo, quantidade: item.quantidade })),
  ];
  const somaCentavos = linhasPagas.reduce(
    (soma, item) => soma + Math.round(valorDoItem(item.produto, item.quantidade) * 100),
    0
  );
  const valorTotal = somaCentavos / 100;
  const quantidadeItens = linhasPagas.reduce((soma, item) => soma + item.quantidade, 0);
  const quantidadeRecompensas = recompensas.reduce((soma, item) => soma + item.quantidade, 0);
  const quantidadeTotal = quantidadeItens + quantidadeRecompensas;
  const pontosGastos = recompensas.reduce(
    (soma, item) => soma + pontosDaRecompensa(item.recompensa) * item.quantidade,
    0
  );
  const pontosTotal = linhasPagas.reduce(
    (soma, item) => soma + pontosDoProduto(item.produto) * item.quantidade,
    0
  );

  return (
    <CarrinhoContext.Provider
      value={{
        itens,
        combos,
        idsCombosIndisponiveis,
        adicionarCombo,
        diminuirCombo,
        removerCombo,
        marcarCombosIndisponiveis,
        recompensas,
        observacao,
        definirObservacao: setObservacao,
        valorTotal,
        quantidadeItens,
        quantidadeRecompensas,
        quantidadeTotal,
        pontosGastos,
        pontosTotal,
        idsIndisponiveis,
        aviso,
        fecharAviso: () => setAviso(null),
        avisar: setAviso,
        marcarIndisponiveis,
        adicionar,
        diminuir,
        remover,
        adicionarRecompensa,
        diminuirRecompensa,
        removerRecompensa,
        manterRecompensas,
        limpar,
      }}
    >
      {children}
    </CarrinhoContext.Provider>
  );
}

export function useCarrinho() {
  const contexto = useContext(CarrinhoContext);
  if (!contexto) throw new Error('useCarrinho deve ser usado dentro do CarrinhoProvider');
  return contexto;
}
