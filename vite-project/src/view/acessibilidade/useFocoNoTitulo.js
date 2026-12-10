import { useEffect, useRef } from 'react';

/**
 * Leva o foco ao título da tela quando ela abre. Num app de página única a troca de tela não recarrega a página,
 * então sem isso o foco fica "no nada" e o leitor de tela não anuncia a tela nova (WCAG 2.4.3).
 * Uso: `const titulo = useFocoNoTitulo();` e `<h1 ref={titulo} tabIndex={-1}>`.
 */
export function useFocoNoTitulo() {
  const titulo = useRef(null);
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
  }, []);
  return titulo;
}
