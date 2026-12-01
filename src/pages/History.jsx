function History({ eventos, carregando, erro }) {
  if (carregando) {
    return (
      <main className="content">
        <section className="card">
          <h2>Histórico</h2>
          <p>Carregando movimentações...</p>
        </section>
      </main>
    )
  }

  if (erro) {
    return (
      <main className="content">
        <section className="card">
          <h2>Histórico</h2>
          <p>Não foi possível carregar o histórico.</p>
        </section>
      </main>
    )
  }

  return (
    <main className="content">
      <section className="card">
        <div className="card-title">
          <div>
            <h2>Histórico</h2>
            <p>Entradas e retiradas registradas pela geladeira.</p>
          </div>

          <span className="inventory-count">
            {eventos.length} eventos
          </span>
        </div>

        {eventos.length === 0 ? (
          <p>Nenhuma movimentação registrada.</p>
        ) : (
          <div className="inventory-list">
            {eventos.map((evento) => (
              <div className="inventory-item" key={evento.id}>
                <div className="inventory-info">
                  <strong>{evento.product?.name || 'Produto'}</strong>
                  <span>
                    {evento.event_type === 'entry' ? 'Entrada' : 'Retirada'}
                    </span>
                  <span>Quantidade: {evento.quantity}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default History