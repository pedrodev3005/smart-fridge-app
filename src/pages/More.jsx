import { useNavigate } from 'react-router-dom'

function More({ pendencias = [] }) {
  const navigate = useNavigate()

  const quantidadePendencias = pendencias.filter(
    (pendencia) => pendencia.status === 'pending'
  ).length

  return (
    <main className="content">
      <section className="card">
        <div className="card-title">
          <div>
            <h2>Mais</h2>
            <p>Outras áreas da Smart Fridge.</p>
          </div>
        </div>

        <div className="sf-more-menu">
          <button
            type="button"
            className="sf-more-option"
            onClick={() => navigate('/produtos')}
          >
            <span className="sf-more-text">
              <strong>Produtos</strong>
              <small>Catálogo de produtos conhecidos</small>
            </span>
          </button>

          <button
            type="button"
            className="sf-more-option"
            onClick={() => navigate('/historico')}
          >
            <span className="sf-more-text">
              <strong>Histórico</strong>
              <small>Entradas e retiradas da geladeira</small>
            </span>
          </button>

          <button
            type="button"
            className="sf-more-option"
            onClick={() => navigate('/pendencias')}
          >
            <span className="sf-more-text">
              <strong>Pendências</strong>
              <small>Detecções que precisam de revisão</small>
            </span>

            {quantidadePendencias > 0 && (
              <span className="sf-more-badge">
                {quantidadePendencias}
              </span>
            )}
          </button>

          <button
            type="button"
            className="sf-more-option"
            onClick={() => navigate('/sistema')}
          >
            <span className="sf-more-text">
              <strong>Sistema</strong>
              <small>Informações e estado do protótipo</small>
            </span>
          </button>
        </div>
      </section>
    </main>
  )
}

export default More