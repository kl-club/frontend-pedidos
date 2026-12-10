import { ICONES_MODALIDADE } from '../../../model/constants/pedidos.js';
import { formatarMoeda, rotuloModalidade } from '../../../model/entities/pedido.js';
import { useTrocaPontosViewModel } from '../../../viewmodel/useTrocaPontosViewModel.js';
import { Botao } from '../../components/Botao/Botao.jsx';
import { BotaoConta } from '../../components/BotaoConta/BotaoConta.jsx';
import { CabecalhoTotem } from '../../components/CabecalhoTotem/CabecalhoTotem.jsx';
import { CategoriasMenu } from '../../components/CategoriasMenu/CategoriasMenu.jsx';
import { Icone } from '../../components/Icone/Icone.jsx';
import styles from './TrocaPontosPage.module.css';
import { useFocoNoTitulo } from '../../acessibilidade/useFocoNoTitulo.js';

function rotuloDoBotao({ recompensa, identificado }) {
  if (!identificado) return 'Identifique-se para resgatar';
  if (recompensa.indisponivel) return 'Indisponível';
  if (recompensa.semSaldo) return `Faltam pontos (${recompensa.pontosNecessarios} pts)`;
  return `Resgatar (${recompensa.pontosNecessarios} pts)`;
}

function CartaoRecompensa({ recompensa, identificado, aoResgatar }) {
  const { produto, pontosNecessarios: pontos, bloqueada, noCarrinho } = recompensa;

  return (
    <article className={bloqueada ? `${styles.cartao} ${styles.bloqueado}` : styles.cartao}>
      <div className={styles.midia}>
        <span className={styles.tipo}>Grátis com pontos</span>
        <span className={styles.custo}>
          <Icone nome="stars" preenchido />
          {pontos} pts
        </span>
        <Icone nome={recompensa.icone} className={styles.ilustracao} />
      </div>

      <div className={styles.corpoCartao}>
        <h3>{produto.nome}</h3>
        <p>{produto.descricao}</p>
        {noCarrinho > 0 && (
          <span className={styles.noCarrinho}>
            <Icone nome="shopping_bag" />
            {noCarrinho} no carrinho
          </span>
        )}
        <button type="button" className={styles.resgatar} disabled={bloqueada} onClick={aoResgatar}>
          <Icone nome={bloqueada ? 'lock' : 'redeem'} />
          {rotuloDoBotao({ recompensa, identificado })}
        </button>
      </div>
    </article>
  );
}

export function TrocaPontosPage() {
  const vm = useTrocaPontosViewModel();
  const titulo = useFocoNoTitulo();
  const carrinhoVazio = vm.quantidadeNoCarrinho === 0;

  return (
    <div className={styles.tela}>
      <CabecalhoTotem aoClicarLogo={vm.irParaCardapio}>
        <span className={styles.modalidade}>
          <Icone nome={ICONES_MODALIDADE[vm.modalidade] ?? 'restaurant'} />
          {rotuloModalidade(vm.modalidade)}
        </span>

        <span className={styles.espaco} />

        <BotaoConta identificado={vm.identificado} aoClicar={vm.irParaConta} />

        {vm.identificado && (
          <span className={styles.saldo}>
            <Icone nome="workspace_premium" />
            {vm.saldo} pts
          </span>
        )}

        <button
          type="button"
          className={styles.sacola}
          onClick={vm.irParaCarrinho}
          disabled={carrinhoVazio}
          aria-label={`Sacola: ${vm.quantidadeNoCarrinho} itens, ${formatarMoeda(vm.valorTotalCarrinho)}`}
        >
          <Icone nome="shopping_bag" />
          {formatarMoeda(vm.valorTotalCarrinho)}
          <span className={styles.contador}>{vm.quantidadeNoCarrinho}</span>
        </button>
      </CabecalhoTotem>

      <div className={styles.corpo}>
        <aside className={styles.lateral}>
          <CategoriasMenu categorias={vm.categorias} selecionadaId={null} aoSelecionar={vm.abrirCategoria} />

          <div className={styles.trocarPontos}>
            <button type="button" className={styles.botaoPontos} aria-current="page">
              <span className={styles.iconePontos}>
                <Icone nome="redeem" />
              </span>
              <span className={styles.textoPontos}>
                <strong>Trocar Pontos</strong>
                <span>Resgate recompensas</span>
              </span>
              <Icone nome="chevron_right" />
            </button>
          </div>
        </aside>

        <main className={styles.principal}>
          <section className={styles.banner}>
            <span className={styles.iconeBanner}>
              <Icone nome="emoji_events" />
            </span>
            <div className={styles.textoBanner}>
              <h1 ref={titulo} tabIndex={-1}>Resgate de Recompensas KL Club</h1>
              <p>
                {vm.identificado
                  ? `Olá, ${vm.nomeCliente}! Troque seus pontos acumulados por sucos, bowls e lanches grátis.`
                  : 'Identifique-se com seu CPF para ver seus pontos e liberar as recompensas.'}
              </p>
            </div>
            {vm.identificado ? (
              <div className={styles.saldoBanner}>
                <span>Seus pontos</span>
                <strong>{vm.saldo} pts</strong>
              </div>
            ) : (
              <Botao variante="secundario" onClick={vm.irParaIdentificacao}>
                <Icone nome="badge" />
                Identificar-se
              </Botao>
            )}
          </section>

          {vm.aviso && (
            <p className={styles.aviso} role="alert">
              <Icone nome="error" />
              {vm.aviso}
              <Botao variante="discreto" onClick={vm.fecharAviso}>
                Entendi
              </Botao>
            </p>
          )}

          {vm.identificado && vm.pontosNoCarrinho > 0 && (
            <p className={styles.aviso}>
              <Icone nome="info" />
              {vm.pontosNoCarrinho} pts já estão reservados no carrinho. Você ainda pode usar {vm.saldoDisponivel} pts.
            </p>
          )}

          {vm.carregando && (
            <p className={styles.aviso} role="status">
              <Icone nome="sync" />
              Carregando recompensas...
            </p>
          )}

          {vm.erro && (
            <p className={styles.aviso} role="alert">
              <Icone nome="error" />
              {vm.erro}
              <Botao variante="discreto" onClick={vm.recarregar}>
                Tentar novamente
              </Botao>
            </p>
          )}

          {vm.semRecompensas && (
            <p className={styles.aviso} role="status">
              <Icone nome="info" />
              Nenhuma recompensa disponível no momento.
            </p>
          )}

          {vm.faixas.map(faixa => (
            <section key={faixa.pontos} className={styles.faixa}>
              <div className={styles.tituloFaixa}>
                <span className={styles.marcador}>{faixa.pontos}p</span>
                <h2>Até {faixa.pontos} Pontos</h2>
                {faixa.bloqueada && <span className={styles.bloqueio}>(Bloqueado)</span>}
                <span className={styles.custoFaixa}>
                  <Icone nome="stars" preenchido />
                  {faixa.pontos} pts
                </span>
              </div>

              <div className={styles.grade}>
                {faixa.recompensas.map(recompensa => (
                  <CartaoRecompensa
                    key={recompensa.idRecompensa}
                    recompensa={recompensa}
                    identificado={vm.identificado}
                    aoResgatar={() => vm.resgatar(recompensa)}
                  />
                ))}
              </div>
            </section>
          ))}
        </main>
      </div>

      <footer className={styles.dock}>
        <Botao tamanho="grande" onClick={vm.irParaCarrinho} disabled={carrinhoVazio}>
          Finalizar ({vm.quantidadeNoCarrinho})
          <Icone nome="arrow_forward" />
        </Botao>
      </footer>
    </div>
  );
}
