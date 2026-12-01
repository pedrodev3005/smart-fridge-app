import { useState } from 'react'

import {
  resolveUnknownProduct,
  dismissUnknownProduct,
} from '../services/api'

import Toast from '../components/Toast'

function PendingPage({
  pendencias,
  produtos,
  carregando,
  erro,
  recarregarPendencias,
  recarregarInventario,
  recarregarEventos,
}) {
  const [produtoSelecionado, setProdutoSelecionado] = useState('')

  const [toast, setToast] = useState({
    mensagem: '',
    tipo: 'sucesso',
  })

  const pendenciasAtivas = pendencias.filter(
    (pendencia) => pendencia.status === 'pending'
  )

  async function resolverPendencia(id) {
    if (!produtoSelecionado) {
      setToast({
        mensagem: 'Selecione um produto primeiro.',
        tipo: 'erro',
      })

      return
    }

    try {
      await resolveUnknownProduct(
        id,
        Number(produtoSelecionado),
        1
      )

      await Promise.all([
        recarregarPendencias(),
        recarregarInventario(),
        recarregarEventos(),
      ])

      setProdutoSelecionado('')

      setToast({
        mensagem: 'Pendência resolvida.',
        tipo: 'sucesso',
      })
    } catch (error) {
      setToast({
        mensagem: error.message,
        tipo: 'erro',
      })
    }
  }

  async function descartarPendencia(id) {
    try {
      await dismissUnknownProduct(id)

      await recarregarPendencias()

      setToast({
        mensagem: 'Pendência descartada.',
        tipo: 'sucesso',
      })
    } catch (error) {
      setToast({
        mensagem: error.message,
        tipo: 'erro',
      })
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
    <>
      <Toast
        mensagem={toast.mensagem}
        tipo={toast.tipo}
        onClose={() =>
          setToast({
            mensagem: '',
            tipo: 'sucesso',
          })
        }
      />

      <main className="content">
        <section className="card">
          <div className="card-title">
            <div>
              <h2>Pendências</h2>
              <p>Detecções que precisam de revisão.</p>
            </div>

            <span className="inventory-count">
              {pendenciasAtivas.length}{' '}
              {pendenciasAtivas.length === 1
                ? 'pendência'
                : 'pendências'}
            </span>
          </div>

          {pendenciasAtivas.length === 0 ? (
            <p>Nenhuma pendência para revisar.</p>
          ) : (
            <div className="inventory-list">
              {pendenciasAtivas.map((pendencia) => (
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

                    {pendencia.image_path && (
                      <span>
                        Imagem: {pendencia.image_path}
                      </span>
                    )}
                  </div>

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
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  )
}

export default PendingPage