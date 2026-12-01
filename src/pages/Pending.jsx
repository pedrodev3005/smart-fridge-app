import { useState } from 'react'

import {
  createUnknownProduct,
  resolveUnknownProduct,
  dismissUnknownProduct,
} from '../services/api'

function Pending({
  pendencias,
  produtos,
  carregando,
  erro,
  recarregarPendencias,
}) {
  const [produtoSelecionado, setProdutoSelecionado] = useState('')

  async function criarPendenciaTeste() {
    try {
      await createUnknownProduct({
        image_path: 'testes/frontend-pendencia.jpg',
        movement_type: 'entry',
        quantity: 1,
      })

      await recarregarPendencias()

      alert('Pendência de teste criada.')
    } catch (error) {
      alert(error.message)
    }
  }

  async function resolverPendencia(id) {
    if (!produtoSelecionado) {
      alert('Selecione um produto primeiro.')
      return
    }

    try {
      await resolveUnknownProduct(
        id,
        Number(produtoSelecionado),
        1
      )

      await recarregarPendencias()

      alert('Pendência resolvida.')
    } catch (error) {
      alert(error.message)
    }
  }

  async function descartarPendencia(id) {
    try {
      await dismissUnknownProduct(id)

      await recarregarPendencias()

      alert('Pendência descartada.')
    } catch (error) {
      alert(error.message)
    }
  }

  if (carregando) {
    return (
      <main className="content">
        <section className="card">
          <h2>Pendências</h2>
          <p>Carregando pendências...</p>
        </section>
      </main>
    )
  }

  if (erro) {
    return (
      <main className="content">
        <section className="card">
          <h2>Pendências</h2>
          <p>Não foi possível carregar as pendências.</p>
        </section>
      </main>
    )
  }

  return (
    <main className="content">
      <section className="card">
        <div className="card-title">
          <div>
            <h2>Pendências</h2>
            <p>Detecções que precisam de revisão.</p>
          </div>

          <span className="inventory-count">
            {pendencias.length} pendências
          </span>
        </div>

        <button
          type="button"
          onClick={criarPendenciaTeste}
        >
          Criar pendência de teste
        </button>

        {pendencias.length === 0 ? (
          <p>Nenhuma pendência para revisar.</p>
        ) : (
          <div className="inventory-list">
            {pendencias.map((pendencia) => (
              <div
                className="inventory-item"
                key={pendencia.id}
              >
                <div className="inventory-info">
                  <strong>
                    {pendencia.detected_name ||
                      'Produto não identificado'}
                  </strong>

                  <span>
                    Tipo:{' '}
                    {pendencia.movement_type === 'entry'
                      ? 'Entrada'
                      : 'Retirada'}
                  </span>

                  <span>
                    Quantidade: {pendencia.quantity}
                  </span>

                  <span>
                    Status: {pendencia.status}
                  </span>

                  {pendencia.image_path && (
                    <span>
                      Imagem: {pendencia.image_path}
                    </span>
                  )}
                </div>

                {pendencia.status === 'pending' && (
                  <div>
                    <select
                      value={produtoSelecionado}
                      onChange={(event) =>
                        setProdutoSelecionado(
                          event.target.value
                        )
                      }
                    >
                      <option value="">
                        Selecione um produto
                      </option>

                      {produtos.map((produto) => (
                        <option
                          key={produto.id}
                          value={produto.id}
                        >
                          {produto.name}
                          {produto.brand
                            ? ` - ${produto.brand}`
                            : ''}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        resolverPendencia(pendencia.id)
                      }
                    >
                      Resolver
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        descartarPendencia(pendencia.id)
                      }
                    >
                      Descartar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Pending