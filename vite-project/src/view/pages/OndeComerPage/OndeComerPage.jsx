import { useOndeComerViewModel } from '../../../viewmodel/useOndeComerViewModel.js';
import { Icone } from '../../components/Icone/Icone.jsx';
import { LogoKlClub } from '../../components/LogoKlClub/LogoKlClub.jsx';
import styles from './OndeComerPage.module.css';
import { useFocoNoTitulo } from '../../acessibilidade/useFocoNoTitulo.js';

const OPCOES = [
  {
    chave: 'local',
    titulo: 'Comer Aqui',
    selo: 'Sustentável',
    etiqueta: 'Salão do Restaurante',
    iconeEtiqueta: 'storefront',
    icone: 'restaurant',
    descricao: 'Consumo no salão com louça e serviço completo da casa.',
  },
  {
    chave: 'viagem',
    titulo: 'Levar para Viagem',
    selo: '100% Reciclável',
    etiqueta: 'Embalagem Selada',
    iconeEtiqueta: 'inventory_2',
    icone: 'takeout_dining',
    descricao: 'Embalagem selada e ecológica pronta para levar com você.',
  },
];

export function OndeComerPage() {
  const vm = useOndeComerViewModel();
  const titulo = useFocoNoTitulo();
  const acoes = { local: vm.comerAqui, viagem: vm.levarParaViagem };

  return (
    <main className={styles.tela}>
      <div className={styles.conteudo}>
        <button type="button" className={styles.voltar} onClick={vm.voltar}>
          <Icone nome="arrow_back" />
          Voltar
        </button>

        <LogoKlClub />
        <h1 ref={titulo} tabIndex={-1} className={styles.titulo}>Onde vai comer hoje?</h1>

        <div className={styles.opcoes}>
          {OPCOES.map(opcao => (
            <button
              key={opcao.chave}
              type="button"
              className={styles.cartao}
              onClick={acoes[opcao.chave]}
            >
              <span className={styles.imagem}>
                <Icone nome={opcao.icone} className={styles.ilustracao} />
                <span className={styles.etiqueta}>
                  <Icone nome={opcao.iconeEtiqueta} />
                  {opcao.etiqueta}
                </span>
              </span>

              <span className={styles.corpo}>
                <span className={styles.nome}>
                  {opcao.titulo}
                  <span className={styles.selo}>{opcao.selo}</span>
                </span>
                <span className={styles.descricao}>{opcao.descricao}</span>
                <span className={styles.rodape}>
                  Toque para selecionar
                  <Icone nome="arrow_forward" />
                  <span className={styles.toque}>
                    <Icone nome="touch_app" />
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
