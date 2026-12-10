import { useCadastroClienteViewModel } from '../../../viewmodel/useCadastroClienteViewModel.js';
import { Botao } from '../../components/Botao/Botao.jsx';
import { Icone } from '../../components/Icone/Icone.jsx';
import { LogoKlClub } from '../../components/LogoKlClub/LogoKlClub.jsx';
import { TecladoVirtual } from '../../components/TecladoVirtual/TecladoVirtual.jsx';
import styles from './CadastroClientePage.module.css';
import { useFocoNoTitulo } from '../../acessibilidade/useFocoNoTitulo.js';

const CAMPOS = [
  { nome: 'nome', rotulo: 'Nome Completo', icone: 'person', placeholder: 'Seu nome e sobrenome' },
  { nome: 'cpf', rotulo: 'CPF', icone: 'badge', placeholder: '000.000.000-00' },
  {
    nome: 'telefone',
    rotulo: 'WhatsApp (envio do cupom & extrato)',
    icone: 'smartphone',
    placeholder: '(11) 90000-0000',
  },
];

export function CadastroClientePage() {
  const vm = useCadastroClienteViewModel();
  const titulo = useFocoNoTitulo();

  return (
    <div className={styles.tela}>
      <header className={styles.cabecalho}>
        <button type="button" className={styles.link} onClick={vm.voltar}>
          <Icone nome="arrow_back" />
          Voltar para Identificação
        </button>
        <LogoKlClub />
        <button type="button" className={styles.pular} onClick={vm.pular}>
          Pular Cadastro
          <Icone nome="arrow_forward" />
        </button>
      </header>

      <div className={styles.corpo}>
        <section className={styles.beneficios}>
          <h1 ref={titulo} tabIndex={-1}>
            Cadastre-se e aproveite o <span>KL Club</span>
          </h1>

          <div className={styles.beneficio}>
            <span className={styles.iconeBeneficio}>
              <Icone nome="local_cafe" />
            </span>
            <div>
              <strong>Troque por sucos &amp; combos</strong>
              <p>Resgate bebidas naturais prensadas, bowls frescos e lanches.</p>
            </div>
          </div>

          <div className={styles.seguro}>
            <Icone nome="verified_user" />
            <div>
              <strong>Cadastro Rápido &amp; Seguro</strong>
              <p>Seus dados são protegidos conforme a LGPD e usados para seu benefício.</p>
            </div>
          </div>
        </section>

        <section className={styles.formulario}>
          <div className={styles.topoFormulario}>
            <h2>
              <Icone nome="badge" />
              Seus Dados de Acesso
            </h2>
            <span className={styles.passo}>Passo 1 de 1</span>
          </div>

          {CAMPOS.map(campo => {
            const ativo = vm.campoAtivo === campo.nome;
            const erro = vm.erros[campo.nome];
            const classes = [styles.campo, ativo && styles.campoAtivo, erro && styles.campoErro]
              .filter(Boolean)
              .join(' ');
            return (
              <label key={campo.nome} className={classes} onPointerDown={() => vm.focar(campo.nome)}>
                <Icone nome={campo.icone} />
                <span className={styles.textoCampo}>
                  <span className={styles.rotulo}>{campo.rotulo}</span>
                  <input
                    value={vm.campos[campo.nome]}
                    placeholder={campo.placeholder}
                    inputMode="none"
                    autoComplete="off"
                    onFocus={() => vm.focar(campo.nome)}
                    onChange={evento => vm.alterar(campo.nome, evento.target.value)}
                    aria-invalid={Boolean(erro)}
                  />
                  {erro && <span className={styles.mensagemErro}>{erro}</span>}
                </span>
              </label>
            );
          })}

          <TecladoVirtual
            modo={vm.modoTeclado}
            aoTeclar={vm.teclar}
            aoApagar={vm.apagar}
            aoAlternar={vm.alternarTeclado}
            desabilitado={vm.enviando}
          />

          {vm.erroGeral && (
            <div className={styles.erroGeral} role="alert">
              <Icone nome="error" />
              <p>{vm.erroGeral}</p>
            </div>
          )}

          <Botao tamanho="grande" className={styles.confirmar} onClick={vm.confirmar} disabled={vm.enviando}>
            {vm.enviando ? 'CADASTRANDO...' : 'CONFIRMAR CADASTRO E IR AO CARDÁPIO'}
            <Icone nome="arrow_forward" />
          </Botao>
        </section>
      </div>
    </div>
  );
}
