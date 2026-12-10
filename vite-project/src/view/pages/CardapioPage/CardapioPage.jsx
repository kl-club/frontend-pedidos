import { ICONES_MODALIDADE } from '../../../model/constants/pedidos.js';
import { formatarMoeda, rotuloModalidade } from '../../../model/entities/pedido.js';
import { useCardapioViewModel } from '../../../viewmodel/useCardapioViewModel.js';
import { Botao } from '../../components/Botao/Botao.jsx';
import { BotaoConta } from '../../components/BotaoConta/BotaoConta.jsx';
import { CabecalhoTotem } from '../../components/CabecalhoTotem/CabecalhoTotem.jsx';
import { CategoriasMenu } from '../../components/CategoriasMenu/CategoriasMenu.jsx';
import { ComboCard } from '../../components/ComboCard/ComboCard.jsx';
import { Icone } from '../../components/Icone/Icone.jsx';
import { ProdutoCard } from '../../components/ProdutoCard/ProdutoCard.jsx';
import styles from './CardapioPage.module.css';
import { useFocoNoTitulo } from '../../acessibilidade/useFocoNoTitulo.js';

export function CardapioPage() {
  const vm = useCardapioViewModel();
  const titulo = useFocoNoTitulo();
  const erro = vm.categorias.error ?? vm.produtos.error;
  const carrinhoVazio = vm.quantidadeNoCarrinho === 0;

  function renderizarProdutos() {
    if (erro) {
      return (
        <div className={styles.erro} role="alert">
          <Icone nome="error" />
          <p>{erro}</p>
          <Botao variante="secundario" onClick={vm.recarregar}>
            Tentar novamente
          </Botao>
        </div>
      );
    }
    if (vm.produtos.status === 'loading') {
      return <p className={styles.mensagem}>Carregando...</p>;
    }
    if (vm.produtos.data.length === 0) {
      return <p className={styles.mensagem}>Nenhum item encontrado.</p>;
    }
    return vm.produtos.data.map(({ tipo, chave, dados }) =>
      tipo === 'combo' ? (
        <ComboCard
          key={chave}
          combo={dados}
          aoAdicionar={() => vm.adicionarComboAoCarrinho(dados)}
          mostrarPontos={vm.mostrarPontos}
        />
      ) : (
        <ProdutoCard
          key={chave}
          produto={dados}
          aoAdicionar={() => vm.adicionarAoCarrinho(dados)}
          mostrarPontos={vm.mostrarPontos}
        />
      )
    );
  }

  return (
    <div className={styles.tela}>
      <CabecalhoTotem aoClicarLogo={vm.irParaInicio}>
        <span className={styles.modalidade}>
          <Icone nome={ICONES_MODALIDADE[vm.modalidade] ?? 'restaurant'} />
          {rotuloModalidade(vm.modalidade)}
        </span>

        <label className={styles.busca}>
          <Icone nome="search" />
          <input
            type="search"
            placeholder="Buscar no cardápio..."
            aria-label="Buscar no cardápio"
            value={vm.busca}
            onChange={evento => vm.definirBusca(evento.target.value)}
          />
        </label>

        <BotaoConta identificado={vm.mostrarPontos} aoClicar={vm.irParaConta} />

        {vm.mostrarPontos && (
          <button
            type="button"
            className={styles.saldo}
            onClick={vm.irParaRecompensas}
            aria-label={`Seus pontos: ${vm.saldoPontos}. Trocar pontos`}
          >
            <Icone nome="workspace_premium" />
            {vm.saldoPontos} pts
          </button>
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
          <CategoriasMenu
            categorias={vm.categorias.data}
            selecionadaId={vm.categoriaSelecionadaId}
            aoSelecionar={vm.selecionarCategoria}
          />

          {vm.mostrarPontos && (
            <div className={styles.trocarPontos}>
              <button type="button" className={styles.botaoPontos} onClick={vm.irParaRecompensas}>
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
          )}
        </aside>

        <main className={styles.grade} aria-labelledby="titulo-cardapio">
          <h1 id="titulo-cardapio" ref={titulo} tabIndex={-1} className="somente-leitor">
            Cardápio
          </h1>
          {renderizarProdutos()}
        </main>
        {/* Avisos curtos para o leitor de tela: categoria, busca e item adicionado (a grade não é região viva). */}
        <p className="somente-leitor" role="status" aria-live="polite">
          {vm.anuncio}
        </p>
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
