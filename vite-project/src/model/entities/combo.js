export function comboDisponivel(combo) {
  return combo?.disponivel === true;
}

// "1× Bauru, 2× Suco de Laranja". Aceita o combo do cardápio (`item.produto.nome`)
// e o combo de um pedido (`item.nome`).
export function composicaoDoCombo(combo) {
  return (combo?.produtos ?? [])
    .map(item => `${item.quantidade}× ${item.produto?.nome ?? item.nome}`)
    .join(', ');
}
