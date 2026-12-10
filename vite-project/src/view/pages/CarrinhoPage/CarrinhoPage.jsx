import { formatarMoeda } from '../../../model/entities/pedido.js';
import { useCarrinhoViewModel } from '../../../viewmodel/useCarrinhoViewModel.js';
import { Botao } from '../../components/Botao/Botao.jsx';
import { Icone } from '../../components/Icone/Icone.jsx';
import { ItemCarrinho } from '../../components/ItemCarrinho/ItemCarrinho.jsx';
import styles from './CarrinhoPage.module.css';
import { useFocoNoTitulo } from '../../acessibilidade/useFocoNoTitulo.js';

export function CarrinhoPage() {
  const vm = useCarrinhoViewModel();
  const titulo = useFocoNoTitulo();

  return (
    <div className={styles.tela}>
      <section className={styles.principal}>
        <div className={styles.topo}>
          <button type="button" className={styles.voltar} onClick={vm.voltar} aria-label="Voltar ao cardápio">
            <Icone nome="arrow_back" />
          </button>
          <h1 ref={titulo} tabIndex={-1} className={styles.titulo}>Revisão do Pedido</h1>
        </div>

        {vm.aviso && (
          <div className={styles.aviso} role="alert">
            <Icone nome="error" />
            <p>{vm.aviso}</p>
          </div>
        )}

        <div className={styles.lista}>
          {vm.vazio ? (
            <p className={styles.vazio}>Seu carrinho está vazio.</p>
          ) : (
            <ul aria-label="Itens do pedido">
              {vm.combos.map(item => (
                <ItemCarrinho
                  key={`combo-${item.idCombo}`}
                  item={item}
                  detalhe={item.composicao}
                  indisponivel={item.indisponivel}
                  mostrarPontos={vm.mostrarPontos}
                  aoAumentar={() => vm.aumentarCombo(item.produto)}
                  aoDiminuir={() => vm.diminuirCombo(item.idCombo)}
                  aoRemover={() => vm.removerCombo(item.idCombo)}
                />
              ))}
              {vm.itens.map(item => (
                <ItemCarrinho
                  key={item.produto.idProduto}
                  item={item}
                  indisponivel={item.indisponivel}
                  mostrarPontos={vm.mostrarPontos}
                  aoAumentar={() => vm.aumentar(item.produto)}
                  aoDiminuir={() => vm.diminuir(item.produto.idProduto)}
                  aoRemover={() => vm.remover(item.produto.idProduto)}
                />
              ))}
            </ul>
          )}

          {vm.recompensas.length > 0 && (
            <>
              <h2 className={styles.tituloResgates}>
                <Icone nome="redeem" />
                Resgatados com pontos
              </h2>
              <ul aria-label="Recompensas resgatadas">
                {vm.recompensas.map(item => (
                  <ItemCarrinho
                    key={item.idRecompensa}
                    item={item}
                    resgatePontos={item.pontos}
                    aoAumentar={() => vm.aumentarRecompensa(item.recompensa)}
                    aoDiminuir={() => vm.diminuirRecompensa(item.idRecompensa)}
                    aoRemover={() => vm.removerRecompensa(item.idRecompensa)}
                  />
                ))}
              </ul>
            </>
          )}
        </div>

        <label className={styles.observacao}>
          <span>
            <Icone nome="edit_note" />
            Observações do Pedido (opcional)
          </span>
          <textarea
            rows={2}
            placeholder="Ex.: leite sem lactose, sem açúcar, sem chantilly..."
            value={vm.observacao}
            onChange={evento => vm.definirObservacao(evento.target.value)}
          />
        </label>

        <div className={styles.acoes}>
          <Botao variante="discreto" onClick={vm.voltar}>
            <Icone nome="arrow_back" />
            Voltar ao Cardápio
          </Botao>
          <Botao variante="discreto" className={styles.limpar} onClick={vm.limpar} disabled={vm.vazio}>
            <Icone nome="delete_sweep" />
            Limpar pedido
          </Botao>
        </div>
      </section>

      <aside className={styles.lateral}>
        {vm.pontosAGanhar > 0 && (
          <div className={styles.recompensa}>
            <Icone nome="stars" preenchido />
            <div>
              <strong>Recompensa KL Club</strong>
              <p>Você vai acumular +{vm.pontosAGanhar} pontos nesta compra!</p>
            </div>
          </div>
        )}

        <div className={styles.resumo}>
          <div className={styles.linha}>
            <span>
              Subtotal ({vm.quantidadeTotal} {vm.quantidadeTotal === 1 ? 'item' : 'itens'})
            </span>
            <span>{formatarMoeda(vm.valorTotal)}</span>
          </div>

          {vm.pontosGastos > 0 && (
            <div className={`${styles.linha} ${styles.linhaResgate}`}>
              <span>Pontos usados</span>
              <span>-{vm.pontosGastos} pts</span>
            </div>
          )}

          <hr />

          <div className={styles.total}>
            <span>Total</span>
            <strong>{formatarMoeda(vm.valorTotal)}</strong>
          </div>

          <Botao tamanho="grande" className={styles.avancar} onClick={vm.avancar} disabled={!vm.podeAvancar}>
            AVANÇAR PARA O PAGAMENTO
            <Icone nome="arrow_forward" />
          </Botao>
        </div>
      </aside>
    </div>
  );
}
