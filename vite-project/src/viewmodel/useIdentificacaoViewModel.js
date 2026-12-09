import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ehSemConexao, MENSAGEM_SEM_CONEXAO } from '../model/api/httpClient.js';
import { cpfValido, mascararCpf, TAMANHO_CPF } from '../model/entities/cliente.js';
import { consultarPontos, entrarPorCpf } from '../model/services/clienteService.js';
import { useCheckout } from './contexts/CheckoutContext.jsx';
import { useInatividade } from './useInatividade.js';

const TEMPO_INATIVIDADE_MS = 20000;
const MENSAGEM_NAO_ENCONTRADO = 'CPF não cadastrado. Crie seu cadastro para começar a pontuar.';
const MENSAGEM_ERRO = 'Não foi possível identificar você. Tente novamente.';
const MENSAGEM_CPF_INVALIDO = 'CPF inválido. Confira os números digitados.';

export function useIdentificacaoViewModel() {
  const navigate = useNavigate();
  const { identificar } = useCheckout();

  const [cpf, setCpf] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  useInatividade(
    TEMPO_INATIVIDADE_MS,
    () => navigate('/totem/inicio', { replace: true }),
    !enviando
  );

  function alterarCpf(transformar) {
    setCpf(atual => transformar(atual).slice(0, TAMANHO_CPF));
    setErro(null);
  }

  async function confirmar() {
    if (enviando || cpf.length !== TAMANHO_CPF) return;
    // CPF com dígitos verificadores errados nem vai à API: não é "não cadastrado", é digitação errada.
    if (!cpfValido(cpf)) {
      setErro({ mensagem: MENSAGEM_CPF_INVALIDO });
      return;
    }

    setEnviando(true);
    try {
      const usuario = await entrarPorCpf(cpf);
      const pontos = await consultarPontos(usuario.idUsuario).catch(() => null);
      identificar({ ...usuario, pontos });
      navigate('/totem/onde-comer');
    } catch (falha) {
      if (falha?.status === 404) {
        setErro({ mensagem: MENSAGEM_NAO_ENCONTRADO, naoEncontrado: true });
      } else {
        setErro({ mensagem: ehSemConexao(falha) ? MENSAGEM_SEM_CONEXAO : MENSAGEM_ERRO });
      }
      setEnviando(false);
    }
  }

  return {
    cpfMascarado: mascararCpf(cpf),
    completo: cpf.length === TAMANHO_CPF,
    enviando,
    erro,
    digitar: digito => alterarCpf(atual => atual + digito),
    apagar: () => alterarCpf(atual => atual.slice(0, -1)),
    limpar: () => alterarCpf(() => ''),
    confirmar,
    criarCadastro: () => navigate('/totem/cadastro', { state: { cpf } }),
    avancarSemCpf: () => {
      identificar(null);
      navigate('/totem/onde-comer');
    },
  };
}
