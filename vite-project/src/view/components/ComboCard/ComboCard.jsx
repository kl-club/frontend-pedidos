import { iconeDaCategoria } from '../../../model/entities/categoria.js';
import { comboDisponivel, composicaoDoCombo } from '../../../model/entities/combo.js';
import { formatarMoeda } from '../../../model/entities/pedido.js';
import { pontosDoProduto } from '../../../model/entities/produto.js';
import { Botao } from '../Botao/Botao.jsx';
import { ChipPontos } from '../ChipPontos/ChipPontos.jsx';
import { Icone } from '../Icone/Icone.jsx';
import { ImagemProduto } from '../ImagemProduto/ImagemProduto.jsx';
// Mesmo visual do card de produto, com o selo "Combo" e a composição.
import styles from '../ProdutoCard/ProdutoCard.module.css';
import proprios from './ComboCard.module.css';

export function ComboCard({ combo, aoAdicionar, mostrarPontos = true }) {
  const disponivel = comboDisponivel(combo);

  return (
    <article className={disponivel ? styles.card : `${styles.card} ${styles.indisponivel}`}>
      <div className={styles.midia}>
        <ImagemProduto
          className={styles.imagem}
          src={combo.imagem}
          alt={combo.nome}
          icone={iconeDaCategoria(combo.categoria?.nome)}
        />
        <span className={proprios.seloCombo}>Combo</span>
        {disponivel ? (
          mostrarPontos && <ChipPontos className={styles.pontos} pontos={pontosDoProduto(combo)} />
        ) : (
          <span className={`${styles.pontos} ${styles.selo}`}>Indisponível</span>
        )}
      </div>

      <div className={styles.corpo}>
        <h3 className={styles.nome}>{combo.nome}</h3>
        <p className={styles.ingredientes}>{composicaoDoCombo(combo)}</p>

        <div className={styles.rodape}>
          <span className={styles.preco}>{formatarMoeda(combo.preco)}</span>
          {disponivel ? (
            <Botao onClick={aoAdicionar} aria-label={`Adicionar ${combo.nome}`}>
              <Icone nome="add" />
              Adicionar
            </Botao>
          ) : (
            <Botao disabled aria-label={`${combo.nome} indisponível`}>
              Indisponível
            </Botao>
          )}
        </div>
      </div>
    </article>
  );
}
