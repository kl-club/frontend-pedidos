import { formatarMoeda } from '../../../model/entities/pedido.js';
import { useMinhaContaViewModel } from '../../../viewmodel/useMinhaContaViewModel.js';
import { Botao } from '../../components/Botao/Botao.jsx';
import { CabecalhoTotem } from '../../components/CabecalhoTotem/CabecalhoTotem.jsx';
import { Icone } from '../../components/Icone/Icone.jsx';
import styles from './MinhaContaPage.module.css';
import { useFocoNoTitulo } from '../../acessibilidade/useFocoNoTitulo.js';

const CLASSE_STATUS = {
  PENDENTE: 'statusPendente',
  PAGO: 'statusPago',
  EM_PREPARO: 'statusPreparo',
  PRONTO_PARA_RETIRADA: 'statusPronto',
  CONCLUIDO: 'statusConcluido',
  CANCELADO: 'statusCancelado',
};

function PontosDoPedido({ pontos, situacao }) {
  if (!(pontos > 0)) return null;
  if (situacao === 'cancelado') {
    return <span className={`${styles.pontos} ${styles.pontosCancelados}`}>+{pontos} pts</span>;
  }
  return (
    <span className={styles.pontos}>
      +{pontos} pts{situacao === 'a receber' && ' a receber'}
    </span>
  );
}

// Pontos gastos em recompensas: voltam ao saldo se o pedido for cancelado.
function PontosGastosDoPedido({ pontos, situacao }) {
  if (!(pontos > 0)) return null;
  const classe = situacao === 'cancelado' ? `${styles.pontos} ${styles.pontosCancelados}` : styles.pontos;
  return (
    <span className={classe}>
      -{pontos} pts{situacao === 'cancelado' && ' devolvidos'}
    </span>
  );
}

function Historico({ vm }) {
  if (vm.status === 'loading') return <p className={styles.mensagem}>Carregando seus pedidos...</p>;

  if (vm.status === 'error') {
    return (
      <div className={styles.erro} role="alert">
        <Icone nome="error" />
        <p>{vm.erro}</p>
        <Botao variante="secundario" onClick={vm.recarregar}>
          Tentar novamente
        </Botao>
      </div>
    );
  }

  if (vm.pedidos.length === 0) {
    return (
      <div className={styles.vazio}>
        <Icone nome="receipt_long" className={styles.iconeVazio} />
        <p>Você ainda não fez pedidos.</p>
      </div>
    );
  }

  return (
    <ul className={styles.lista}>
      {vm.pedidos.map(pedido => (
        <li key={pedido.id} className={styles.pedido}>
          <div className={styles.topoPedido}>
            <strong>Pedido #{pedido.id}</strong>
            <span className={styles.data}>{pedido.data}</span>
            <span className={`${styles.status} ${styles[CLASSE_STATUS[pedido.status]] ?? ''}`}>
              {pedido.rotuloStatus}
            </span>
          </div>
          <p className={styles.itens}>{pedido.itens}</p>
          <div className={styles.rodapePedido}>
            <span className={styles.detalhes}>
              {pedido.formaPagamento} · {pedido.modalidade}
            </span>
            <PontosDoPedido pontos={pedido.pontos} situacao={pedido.situacaoPontos} />
            <PontosGastosDoPedido pontos={pedido.pontosGastos} situacao={pedido.situacaoPontos} />
            <strong className={styles.valor}>{formatarMoeda(pedido.valorTotal)}</strong>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MinhaContaPage() {
  const vm = useMinhaContaViewModel();
  const titulo = useFocoNoTitulo();

  return (
    <div className={styles.tela}>
      <CabecalhoTotem aoVoltar={vm.voltar} rotuloVoltar="Voltar ao cardápio" icone="account_circle" titulo="Minha Conta" refTitulo={titulo} mostrarLogo={false}>
        <span className={styles.espaco} />
        <Botao variante="discreto" onClick={vm.sair}>
          <Icone nome="logout" />
          Sair da conta
        </Botao>
      </CabecalhoTotem>

      <div className={styles.corpo}>
        <aside className={styles.lateral}>
          <section className={styles.perfil}>
            <span className={styles.avatar} aria-hidden="true">
              {vm.iniciais}
            </span>
            <div className={styles.dados}>
              <strong>{vm.nome}</strong>
              {vm.cpf && <span>CPF {vm.cpf}</span>}
              {vm.telefone && <span>WhatsApp {vm.telefone}</span>}
            </div>
          </section>

          <section className={styles.saldo}>
            <span className={styles.iconeSaldo}>
              <Icone nome="workspace_premium" preenchido />
            </span>
            <div>
              <span className={styles.rotulo}>Seus pontos KL Club</span>
              <strong>{vm.pontos} pts</strong>
            </div>
          </section>

          <div className={styles.numeros}>
            <div>
              <span className={styles.rotulo}>Pedidos</span>
              <strong>{vm.quantidadePedidos}</strong>
            </div>
            <div>
              <span className={styles.rotulo}>Total em pedidos concluídos</span>
              <strong>{formatarMoeda(vm.totalGasto)}</strong>
            </div>
          </div>

          <Botao tamanho="grande" className={styles.trocar} onClick={vm.trocarPontos}>
            <Icone nome="redeem" />
            Trocar pontos
          </Botao>

          <p className={styles.aviso}>
            <Icone nome="info" />
            Pontos de pedidos em dinheiro entram após o pagamento no balcão.
          </p>
        </aside>

        <main className={styles.historico}>
          <div className={styles.tituloHistorico}>
            <h2>Histórico de pedidos</h2>
            {vm.status === 'success' && vm.pedidos.length > 0 && (
              <span className={styles.contagem}>{vm.pedidos.length}</span>
            )}
          </div>
          <div aria-live="polite" className={styles.conteudoHistorico}>
            <Historico vm={vm} />
          </div>
        </main>
      </div>
    </div>
  );
}
