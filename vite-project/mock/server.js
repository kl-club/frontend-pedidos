// API fake para desenvolvimento: lê e grava o db.json e responde no formato do backend real.
import jsonServer from 'json-server';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORTA = Number(process.env.PORTA_MOCK ?? 8080);
const arquivoDb = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'db.json');

const server = jsonServer.create();
const router = jsonServer.router(arquivoDb);
const db = router.db;

db.defaults({ categorias: [], produtos: [], pedidos: [], usuarios: [] }).write();

server.use(jsonServer.defaults({ logger: true }));
server.use(jsonServer.bodyParser);

const somenteDigitos = texto => String(texto ?? '').replace(/\D/g, '');
const erro = (res, status, codigo, detail) => res.status(status).json({ codigo, detail });
const proximoId = (lista, campo) => lista.reduce((maior, item) => Math.max(maior, item[campo] ?? 0), 0) + 1;

function paraCategoria(c) {
  return { idCategoria: c.id, nome: c.nome, ativo: c.ativo ?? true };
}

function paraProduto(p) {
  const categoria = db.get('categorias').find({ id: p.categoriaId }).value();
  return {
    idProduto: p.id,
    nome: p.nome,
    ingredientes: p.descricao ?? null,
    porcao: p.porcao ?? null,
    calorias: p.calorias ?? null,
    preco: p.valorUnitario,
    pontuacao: p.pontos ?? 0,
    imagem: p.imagemUrl ?? null,
    disponibilidade: p.disponivel ?? true,
    categoria: categoria ? paraCategoria(categoria) : null,
  };
}

function paraPedido(p) {
  return {
    idPedido: p.id,
    statusPedido: p.status,
    dataHora: p.criadoEm,
    modalidade: p.modalidade,
    formaPagamento: p.formaPagamento,
    observacoes: p.observacao ?? null,
    valorTotal: p.valorTotal,
    pontosGerados: p.pontosGanhos ?? 0,
    itens: (p.itens ?? []).map(item => ({
      idProduto: item.produtoId,
      nome: item.nome,
      quantidade: item.quantidade,
      valorUnitario: item.valorUnitario,
      valorTotal: item.valorTotal,
    })),
  };
}

const pedidosDoUsuario = idUsuario =>
  db.get('pedidos').filter(p => p.cliente?.idUsuario === idUsuario).value();

function buscarUsuario(req, res) {
  const usuario = db.get('usuarios').find({ idUsuario: Number(req.params.id) }).value();
  if (!usuario) erro(res, 404, 'USUARIO_NAO_ENCONTRADO', 'Usuário não encontrado.');
  return usuario;
}

// ---- Cardápio ----

server.get('/categorias', (_req, res) => {
  res.json(db.get('categorias').value().map(paraCategoria));
});

server.get('/produtos', (req, res) => {
  const idCategoria = req.query.categoria === undefined ? undefined : Number(req.query.categoria);
  const produtos = db
    .get('produtos')
    .value()
    .filter(p => idCategoria === undefined || p.categoriaId === idCategoria);
  res.json(produtos.map(paraProduto));
});

// ---- Usuários ----

server.post('/usuarios/login', (req, res) => {
  const usuario = db.get('usuarios').find({ cpf: somenteDigitos(req.body.cpf) }).value();
  if (!usuario) return erro(res, 404, 'USUARIO_NAO_ENCONTRADO', 'CPF não cadastrado.');
  res.json(usuario);
});

server.post('/usuarios', (req, res) => {
  const nome = String(req.body.nome ?? '').trim();
  const cpf = somenteDigitos(req.body.cpf);
  const telefone = somenteDigitos(req.body.telefone);
  if (!nome || cpf.length !== 11 || telefone.length !== 11) {
    return erro(res, 400, 'PARAMETRO_INVALIDO', 'Nome, CPF e telefone são obrigatórios.');
  }

  const usuarios = db.get('usuarios');
  if (usuarios.find({ cpf }).value()) return erro(res, 409, 'USUARIO_CPF_EXISTENTE', 'CPF já cadastrado.');
  if (usuarios.find({ telefone }).value()) {
    return erro(res, 409, 'USUARIO_TELEFONE_EXISTENTE', 'Telefone já cadastrado.');
  }

  const usuario = { idUsuario: proximoId(usuarios.value(), 'idUsuario'), nome, cpf, telefone, pontosAcumulados: 0 };
  usuarios.push(usuario).write();
  res.status(201).json(usuario);
});

server.get('/usuarios/:id/pontos', (req, res) => {
  const usuario = buscarUsuario(req, res);
  if (usuario) res.json({ pontosAcumulados: usuario.pontosAcumulados ?? 0 });
});

server.get('/usuarios/:id/resumo', (req, res) => {
  const usuario = buscarUsuario(req, res);
  if (!usuario) return;
  const pedidos = pedidosDoUsuario(usuario.idUsuario).filter(p => p.status !== 'CANCELADO');
  res.json({
    quantidadePedidos: pedidos.length,
    totalGasto: Math.round(pedidos.reduce((soma, p) => soma + p.valorTotal, 0) * 100) / 100,
    pontosAcumulados: usuario.pontosAcumulados ?? 0,
  });
});

server.get('/usuarios/:id/pedidos', (req, res) => {
  const usuario = buscarUsuario(req, res);
  if (!usuario) return;
  const pedidos = [...pedidosDoUsuario(usuario.idUsuario)].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  res.json(pedidos.map(paraPedido));
});

// ---- Pedidos ----

server.post('/pedidos', (req, res) => {
  const { idUsuario, modalidade, formaPagamento, observacoes, itens } = req.body;
  if (!Array.isArray(itens) || itens.length === 0 || !formaPagamento) {
    return erro(res, 400, 'PARAMETRO_INVALIDO', 'Informe os itens e a forma de pagamento.');
  }

  const linhas = [];
  for (const { idProduto, quantidade } of itens) {
    const produto = db.get('produtos').find({ id: idProduto }).value();
    if (!produto) return erro(res, 404, 'PRODUTO_NAO_ENCONTRADO', `Produto ${idProduto} não encontrado.`);
    if (produto.disponivel === false) {
      return erro(res, 422, 'PRODUTO_INDISPONIVEL', `${produto.nome} está indisponível.`);
    }
    const valorTotal = (Math.round(produto.valorUnitario * 100) * quantidade) / 100;
    linhas.push({ produtoId: produto.id, nome: produto.nome, quantidade, valorUnitario: produto.valorUnitario, valorTotal });
  }

  const usuario = idUsuario ? db.get('usuarios').find({ idUsuario }).value() : null;
  const valorTotal = Math.round(linhas.reduce((soma, l) => soma + l.valorTotal, 0) * 100) / 100;
  const status = formaPagamento === 'DINHEIRO' ? 'PENDENTE' : 'PAGO';
  const pontosGanhos = usuario ? Math.floor(valorTotal) : 0;

  const pedido = {
    id: proximoId(db.get('pedidos').value(), 'id'),
    status,
    modalidade: modalidade ?? 'LOCAL',
    criadoEm: new Date().toISOString(),
    itens: linhas,
    observacao: observacoes ?? null,
    formaPagamento,
    valorTotal,
    pontosGanhos,
    origem: { tipo: 'TOTEM', identificacao: 'Totem dev' },
    cliente: usuario ? { idUsuario: usuario.idUsuario, nome: usuario.nome } : null,
  };
  db.get('pedidos').push(pedido).write();

  // Pedido em dinheiro só credita os pontos quando for pago no balcão.
  if (usuario && status === 'PAGO') {
    db.get('usuarios')
      .find({ idUsuario: usuario.idUsuario })
      .assign({ pontosAcumulados: (usuario.pontosAcumulados ?? 0) + pontosGanhos })
      .write();
  }

  res.status(201).json(paraPedido(pedido));
});

// Demais rotas (ex.: /configuracoes) direto do db.json.
server.use(router);

server.listen(PORTA, () => console.log(`API fake em http://localhost:${PORTA}`));
