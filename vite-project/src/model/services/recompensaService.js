import { httpClient } from '../api/httpClient.js';

// GET /recompensas?ativo=true: só as que o cliente pode trocar, dos menores aos maiores custos.
// A API devolve também as de produto indisponível; o totem as mostra bloqueadas.
export async function listarRecompensasAtivas() {
  const resposta = await httpClient.get('/recompensas', { params: { ativo: true } });
  return resposta.data;
}
