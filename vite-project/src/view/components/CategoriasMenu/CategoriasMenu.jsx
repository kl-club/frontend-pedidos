import { useCallback, useEffect, useRef, useState } from 'react';
import { ehCategoriaDeCombos, iconeDaCategoria } from '../../../model/entities/categoria.js';
import { Icone } from '../Icone/Icone.jsx';
import styles from './CategoriasMenu.module.css';

const ICONE_TODOS = 'restaurant_menu';
const SEM_ROLAGEM = Object.freeze({ cima: false, baixo: false });

/**
 * Menu lateral de categorias. "Todos" e a categoria "Combos" ficam fixos no topo; as demais rolam
 * dentro do próprio menu, para a tela do cardápio nunca precisar descer.
 *
 * Quando a lista não cabe, um esmaecido com seta aparece na borda que ainda tem categorias (embaixo no
 * início, nas duas no meio, em cima no fim). A barra de rolagem do navegador fica escondida.
 */
export function CategoriasMenu({ categorias, selecionadaId, aoSelecionar }) {
  const comoOpcao = categoria => ({
    id: categoria.idCategoria,
    nome: categoria.nome,
    icone: iconeDaCategoria(categoria.nome),
  });
  const fixas = [
    { id: undefined, nome: 'Todos', icone: ICONE_TODOS },
    ...categorias.filter(c => ehCategoriaDeCombos(c.nome)).map(comoOpcao),
  ];
  const rolaveis = categorias.filter(c => !ehCategoriaDeCombos(c.nome)).map(comoOpcao);

  const listaRef = useRef(null);
  const [rolagem, setRolagem] = useState(SEM_ROLAGEM);

  const medir = useCallback(() => {
    const lista = listaRef.current;
    if (!lista) return;
    const { scrollTop, scrollHeight, clientHeight } = lista;
    const sobra = scrollHeight - clientHeight;
    if (sobra <= 1) {
      setRolagem(SEM_ROLAGEM);
      return;
    }
    setRolagem({ cima: scrollTop > 2, baixo: scrollTop < sobra - 2 });
  }, []);

  // Mede de novo quando a lista muda de tamanho (janela, categorias carregadas).
  useEffect(() => {
    const lista = listaRef.current;
    if (!lista) return undefined;
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(lista);
    return () => observador.disconnect();
  }, [medir, rolaveis.length]);

  const item = opcao => {
    const ativo = selecionadaId === opcao.id;
    return (
      <button
        key={opcao.id ?? 'todos'}
        type="button"
        className={ativo ? `${styles.item} ${styles.ativo}` : styles.item}
        aria-pressed={ativo}
        onClick={() => aoSelecionar(opcao.id)}
      >
        <span className={styles.icone}>
          <Icone nome={opcao.icone} preenchido={ativo} />
        </span>
        <span className={styles.nome}>{opcao.nome}</span>
        {ativo && <span className={styles.indicador} aria-hidden="true" />}
      </button>
    );
  };

  return (
    <nav className={styles.menu} aria-label="Categorias">
      <span className={styles.rotulo}>Categorias</span>
      <div className={styles.fixas}>{fixas.map(item)}</div>
      {rolaveis.length > 0 && (
        <div className={styles.areaRolagem}>
          <div ref={listaRef} className={styles.rolaveis} onScroll={medir}>
            {rolaveis.map(item)}
          </div>

          <span className={rolagem.cima ? `${styles.sombraTopo} ${styles.visivel}` : styles.sombraTopo} aria-hidden="true">
            <Icone nome="expand_less" />
          </span>
          <span className={rolagem.baixo ? `${styles.sombraBase} ${styles.visivel}` : styles.sombraBase} aria-hidden="true">
            <Icone nome="expand_more" />
          </span>
        </div>
      )}
    </nav>
  );
}
