// Valores dos enums da API (FormaPagamento, Modalidade e StatusPedido do backend).
export const FORMAS_PAGAMENTO = {
  PIX: 'PIX',
  CREDITO: 'CREDITO',
  DEBITO: 'DEBITO',
  VOUCHER: 'VOUCHER',
  DINHEIRO: 'DINHEIRO',
};

// Ordem dos cards na tela de pagamento (grade 3 + 2).
export const FORMAS_PAGAMENTO_TOTEM = [
  FORMAS_PAGAMENTO.PIX,
  FORMAS_PAGAMENTO.CREDITO,
  FORMAS_PAGAMENTO.DEBITO,
  FORMAS_PAGAMENTO.VOUCHER,
  FORMAS_PAGAMENTO.DINHEIRO,
];

export const ROTULOS_PAGAMENTO_TOTEM = {
  PIX: 'Pix',
  CREDITO: 'Cartão de Crédito',
  DEBITO: 'Cartão de Débito',
  VOUCHER: 'Voucher / VR',
  DINHEIRO: 'Dinheiro',
};

export const MODALIDADES = {
  LOCAL: 'LOCAL',
  RETIRADA: 'RETIRADA',
};

export const MODALIDADE_TOTEM = MODALIDADES.LOCAL;

export const ROTULOS_MODALIDADE = {
  LOCAL: 'Comer no local',
  RETIRADA: 'Levar para viagem',
};

export const ICONES_MODALIDADE = {
  LOCAL: 'restaurant',
  RETIRADA: 'takeout_dining',
};

export const STATUS_PEDIDO = {
  // Pedido em DINHEIRO nasce PENDENTE: o pagamento é feito no balcão.
  PENDENTE: 'PENDENTE',
  CANCELADO: 'CANCELADO',
};

export const ROTULOS_STATUS = {
  PENDENTE: 'Aguardando pagamento',
  PAGO: 'Pago',
  EM_PREPARO: 'Em preparo',
  PRONTO_PARA_RETIRADA: 'Pronto para retirada',
  CONCLUIDO: 'Concluído',
  CANCELADO: 'Cancelado',
};

// Erros do POST /pedidos causados por um item do carrinho.
export const CODIGOS_ERRO_ITEM = ['PRODUTO_INDISPONIVEL', 'PRODUTO_NAO_ENCONTRADO'];

// Erros do POST /pedidos causados por uma recompensa trocada por pontos.
export const CODIGOS_ERRO_RECOMPENSA = ['RECOMPENSA_INDISPONIVEL', 'RECOMPENSA_NAO_ENCONTRADA'];
export const CODIGO_PONTOS_INSUFICIENTES = 'PONTOS_INSUFICIENTES';

// Erros do POST /pedidos causados por um combo do carrinho.
export const CODIGOS_ERRO_COMBO = ['COMBO_INDISPONIVEL', 'COMBO_NAO_ENCONTRADO'];
