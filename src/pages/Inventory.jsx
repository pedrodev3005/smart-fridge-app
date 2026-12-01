function Inventory({ produtos, carregando, erro }) {
  if (carregando) {
    return (
      <main className="content">
        <section className="card">
          <h2>Inventário</h2>
          <p>Carregando inventário...</p>
        </section>
      </main>
    )
  }

  if (erro) {
    return (
      <main className="content">
        <section className="card">
          <h2>Inventário</h2>
          <p>Não foi possível carregar o inventário.</p>
        </section>
      </main>
    )
  }

  return (
    <main className="content">
      <section className="card">
        <div className="card-title">
          <div>
            <h2>Inventário</h2>
            <p>Produtos atualmente disponíveis na geladeira.</p>
          </div>

          <span className="inventory-count">
            {produtos.length} itens
          </span>
        </div>

        {produtos.length === 0 ? (
          <p>Nenhum produto no inventário.</p>
        ) : (
          <div className="inventory-list">
            {produtos.map((item) => (
              <div className="inventory-item" key={item.id}>
                <div className="inventory-info">
                  <strong>{item.product.name}</strong>
                  <span>{item.product.category}</span>
                </div>

                <span className="status">
                  Quantidade: {item.quantity}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Inventory