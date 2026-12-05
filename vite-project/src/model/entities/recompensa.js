import { iconeDaCategoria } from './categoria.js';
import { estaDisponivel } from './produto.js';

// A recompensa só pode ser trocada com o produto disponível (a API recusa o resto).
export function estaResgatavel(recompensa) {
  return recompensa?.ativo === true && estaDisponivel(recompensa?.produto);
}

export function iconeDaRecompensa(recompensa) {
  return iconeDaCategoria(recompensa?.produto?.categoria?.nome);
}

export function pontosDaRecompensa(recompensa) {
  return Number.isFinite(recompensa?.pontosNecessarios) ? recompensa.pontosNecessarios : 0;
}

// Agrupa por custo, do menor para o maior: cada grupo vira uma faixa "Até N pontos".
export function agruparPorCusto(recompensas) {
  const faixas = new Map();
  for (const recompensa of recompensas) {
    const pontos = pontosDaRecompensa(recompensa);
    if (!faixas.has(pontos)) faixas.set(pontos, []);
    faixas.get(pontos).push(recompensa);
  }
  return [...faixas.entries()]
    .sort(([a], [b]) => a - b)
    .map(([pontos, itens]) => ({ pontos, recompensas: itens }));
}
