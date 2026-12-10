import { useIdentificacaoViewModel } from '../../../viewmodel/useIdentificacaoViewModel.js';
import { Botao } from '../../components/Botao/Botao.jsx';
import { Icone } from '../../components/Icone/Icone.jsx';
import { LogoKlClub } from '../../components/LogoKlClub/LogoKlClub.jsx';
import { TecladoNumerico } from '../../components/TecladoNumerico/TecladoNumerico.jsx';
import styles from './IdentificacaoPage.module.css';
import { useFocoNoTitulo } from '../../acessibilidade/useFocoNoTitulo.js';

export function IdentificacaoPage() {
  const vm = useIdentificacaoViewModel();
  const titulo = useFocoNoTitulo();

  return (
    <div className={styles.tela}>
      <aside className={styles.lateral}>
        <LogoKlClub />

        <div className={styles.destaque}>
          <Icone nome="local_drink" className={styles.ilustracao} />
          <div className={styles.textoDestaque}>
            <strong>Identifique-se para pontuar</strong>
            <span>Acumule cashback e resgate sucos no próximo pedido.</span>
          </div>
        </div>

        <div className={styles.opcoes}>
          <button type="button" className={styles.criarCadastro} onClick={vm.criarCadastro}>
            <span className={styles.iconeOpcao}>
              <Icone nome="person_add" />
            </span>
            Criar Cadastro / Novo Cliente
            <Icone nome="chevron_right" />
          </button>

          <button type="button" className={styles.semCpf} onClick={vm.avancarSemCpf}>
            <Icone nome="no_accounts" />
            Avançar sem CPF
            <span className={styles.irCardapio}>
              Ir ao cardápio
              <Icone nome="chevron_right" />
            </span>
          </button>
        </div>
      </aside>

      <main className={styles.principal}>
        <div className={styles.cabecalho}>
          <h1 ref={titulo} tabIndex={-1}>
            <Icone nome="badge" />
            Informe seu CPF
          </h1>
          <p>Para acumular pontos no clube</p>
        </div>

        <output className={vm.erro ? `${styles.visor} ${styles.visorErro}` : styles.visor}>
          {vm.cpfMascarado}
        </output>

        <div className={styles.aviso} aria-live="polite">
          {vm.erro && (
            <div className={styles.erro} role="alert">
              <Icone nome="error" />
              <p>{vm.erro.mensagem}</p>
              {vm.erro.naoEncontrado && (
                <Botao variante="secundario" onClick={vm.criarCadastro}>
                  Criar cadastro
                </Botao>
              )}
            </div>
          )}
        </div>

        <div className={styles.teclado}>
          <TecladoNumerico
            aoDigitar={vm.digitar}
            aoApagar={vm.apagar}
            aoLimpar={vm.limpar}
            desabilitado={vm.enviando}
          />

          <Botao
            tamanho="grande"
            className={styles.confirmar}
            onClick={vm.confirmar}
            disabled={!vm.completo || vm.enviando}
          >
            {vm.enviando ? 'IDENTIFICANDO...' : 'CONFIRMAR CPF'}
            <Icone nome={vm.enviando ? 'sync' : 'arrow_forward'} className={vm.enviando ? styles.girando : ''} />
          </Botao>

          <span className={styles.privacidade}>
            <Icone nome="lock" />
            Privacidade protegida
          </span>
        </div>
      </main>
    </div>
  );
}
