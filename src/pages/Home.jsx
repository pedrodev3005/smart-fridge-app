import { Link } from 'react-router-dom'

function Home({
  inventario,
  eventos,
  pendencias,
  carregandoInventario,
  carregandoEventos,
  carregandoPendencias,
}) {
  const quantidadeTotal = inventario.reduce(
    (total, item) => total + item.quantity,
    0
  )

  const pendenciasAtivas = pendencias.filter(
    (pendencia) => pendencia.status === 'pending'
  )

  const eventosOrdenados = [...eventos].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  )

  const ultimoEvento = eventosOrdenados[0]

  function formatarData(timestamp) {
    if (!timestamp) return ''

    return new Date(timestamp).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <main className="content">
      <section className="card destaque">
        <span>Minha geladeira</span>

        <h2>
          {carregandoInventario
            ? 'Carregando...'
            : `${quantidadeTotal} ${quantidadeTotal === 1 ? 'item' : 'itens'}`}
        </h2>

        <p>Inventário atualizado automaticamente</p>
      </section>

      <section className="card">
        <h2>Produtos disponíveis</h2>

        {carregandoInventario ? (
          <p>Carregando produtos...</p>
        ) : inventario.length === 0 ? (
          <p>Nenhum produto na geladeira.</p>
        ) : (
          <div className="product-list">
            {inventario.map((item) => (
              <div className="product" key={item.id}>
                <div className="product-icon">✓</div>

                <div className="home-product-info">
                  <strong>{item.product.name}</strong>

                  <span>
                    {item.quantity}{' '}
                    {item.quantity === 1 ? 'unidade' : 'unidades'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2>Último evento</h2>

        {carregandoEventos ? (
          <p>Carregando histórico...</p>
        ) : !ultimoEvento ? (
          <p>Nenhuma movimentação registrada ainda.</p>
        ) : (
          <div className="event">
            <div className="event-icon">
              {ultimoEvento.event_type === 'entry' ? '+' : '−'}
            </div>

            <div>
              <strong>
                {ultimoEvento.product.name}{' '}
                {ultimoEvento.event_type === 'entry'
                  ? 'adicionado'
                  : 'retirado'}
              </strong>

              <p>
                {ultimoEvento.quantity}{' '}
                {ultimoEvento.quantity === 1 ? 'unidade' : 'unidades'}
                {' · '}
                {formatarData(ultimoEvento.timestamp)}
              </p>
            </div>
          </div>
        )}
      </section>

      {!carregandoPendencias && pendenciasAtivas.length > 0 && (
        <section className="card pending-home-card">
          <div>
            <h2>
              {pendenciasAtivas.length === 1
                ? '1 pendência'
                : `${pendenciasAtivas.length} pendências`}
            </h2>

            <p>
              {pendenciasAtivas.length === 1
                ? 'Uma detecção precisa da sua revisão.'
                : 'Algumas detecções precisam da sua revisão.'}
            </p>
          </div>

          <Link
            className="primary-button notification-link"
            to="/pendencias"
          >
            Revisar
          </Link>
        </section>
      )}

      <section className="card">
        <h2>Receitas para você</h2>

        <p>
          Descubra receitas que podem ser preparadas com os produtos
          disponíveis na sua geladeira.
        </p>

        <Link
          className="primary-button notification-link"
          to="/receitas"
        >
          Ver receitas
        </Link>
      </section>
    </main>
  )
}

export default Home