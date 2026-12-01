import { useState } from 'react'

import { createInventoryMovement } from '../services/api'
import Toast from '../components/Toast'

function Inventory({
  produtos,
  catalogo,
  carregando,
  erro,
  recarregarInventario,
  recarregarEventos,
}) {
  const [mostrarAjuste, setMostrarAjuste] = useState(false)
  const [produtoSelecionado, setProdutoSelecionado] = useState('')
  const [tipoMovimento, setTipoMovimento] = useState('entry')
  const [quantidade, setQuantidade] = useState(1)
  const [salvando, setSalvando] = useState(false)

  const [toast, setToast] = useState({
    mensagem: '',
    tipo: 'sucesso',
  })

  const quantidadeTotal = produtos.reduce(
    (total, item) => total + item.quantity,
    0
  )

  async function ajustarEstoque(event) {
    event.preventDefault()

    if (!produtoSelecionado) {
      setToast({
        mensagem: 'Selecione um produto.',
        tipo: 'erro',
      })
      return
    }

    if (Number(quantidade) < 1) {
      setToast({
        mensagem: 'A quantidade deve ser maior que zero.',
        tipo: 'erro',
      })
      return
    }

    setSalvando(true)

    try {
      await createInventoryMovement({
        product_id: Number(produtoSelecionado),
        movement_type: tipoMovimento,
        quantity: Number(quantidade),
      })

      await Promise.all([
        recarregarInventario(),
        recarregarEventos(),
      ])

      setToast({
        mensagem:
          tipoMovimento === 'entry'
            ? 'Entrada registrada no inventário.'
            : 'Retirada registrada no inventário.',
        tipo: 'sucesso',
      })

      setProdutoSelecionado('')
      setTipoMovimento('entry')
      setQuantidade(1)
      setMostrarAjuste(false)
    } catch (error) {
      setToast({
        mensagem: error.message,
        tipo: 'erro',
      })
    } finally {
      setSalvando(false)
    }
  }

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
              <h2>Inventário</h2>
              <p>
                Produtos atualmente disponíveis na geladeira.
              </p>
            </div>

            <span className="inventory-count">
              {quantidadeTotal}{' '}
              {quantidadeTotal === 1 ? 'item' : 'itens'}
            </span>
          </div>

          {produtos.length === 0 ? (
            <p>Nenhum produto no inventário.</p>
          ) : (
            <div className="inventory-list">
              {produtos.map((item) => (
                <div
                  className="inventory-item"
                  key={item.id}
                >
                  <div className="inventory-info">
                    <strong>{item.product.name}</strong>

                    <span>
                      {item.product.brand || 'Sem marca'}
                    </span>

                    <span>{item.product.category}</span>
                  </div>

                  <span className="status">
                    {item.quantity}{' '}
                    {item.quantity === 1
                      ? 'unidade'
                      : 'unidades'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="manual-adjust-header">
            <div>
              <h2>Ajuste manual</h2>
              <p>
                Corrija o estoque quando necessário.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setMostrarAjuste(!mostrarAjuste)
              }
            >
              {mostrarAjuste
                ? 'Cancelar'
                : 'Ajustar estoque'}
            </button>
          </div>

          {mostrarAjuste && (
            <form onSubmit={ajustarEstoque}>
              <div>
                <label htmlFor="manual-product">
                  Produto
                </label>

                <select
                  id="manual-product"
                  value={produtoSelecionado}
                  onChange={(event) =>
                    setProdutoSelecionado(
                      event.target.value
                    )
                  }
                  required
                >
                  <option value="">
                    Selecione um produto
                  </option>

                  {catalogo.map((produto) => (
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
              </div>

              <div>
                <label htmlFor="manual-type">
                  Movimento
                </label>

                <select
                  id="manual-type"
                  value={tipoMovimento}
                  onChange={(event) =>
                    setTipoMovimento(
                      event.target.value
                    )
                  }
                >
                  <option value="entry">
                    Entrada
                  </option>

                  <option value="exit">
                    Retirada
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="manual-quantity">
                  Quantidade
                </label>

                <input
                  id="manual-quantity"
                  type="number"
                  min="1"
                  value={quantidade}
                  onChange={(event) =>
                    setQuantidade(event.target.value)
                  }
                  required
                />
              </div>

              <button
                type="submit"
                disabled={salvando}
              >
                {salvando
                  ? 'Salvando...'
                  : 'Confirmar ajuste'}
              </button>
            </form>
          )}
        </section>
      </main>
    </>
  )
}

export default Inventory