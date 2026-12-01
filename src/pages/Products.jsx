import { useState } from 'react'

import {
  createProduct,
} from '../services/api'

import Toast from '../components/Toast'

function Products({
  produtos,
  carregando,
  erro,
  recarregarProdutos,
}) {
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [category, setCategory] = useState('Não categorizado')
  const [salvando, setSalvando] = useState(false)

  const [toast, setToast] = useState({
    mensagem: '',
    tipo: 'sucesso',
  })

  async function handleSubmit(event) {
    event.preventDefault()

    setSalvando(true)

    try {
      await createProduct({
        name,
        brand: brand || null,
        category,
      })

      setToast({
        mensagem: 'Produto cadastrado com sucesso.',
        tipo: 'sucesso',
      })

      setName('')
      setBrand('')
      setCategory('Não categorizado')

      await recarregarProdutos()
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
          <h2>Produtos</h2>
          <p>Carregando produtos...</p>
        </section>
      </main>
    )
  }

  if (erro) {
    return (
      <main className="content">
        <section className="card">
          <h2>Produtos</h2>
          <p>Não foi possível carregar os produtos.</p>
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
              <h2>Catálogo de produtos</h2>
              <p>Produtos conhecidos pelo sistema.</p>
            </div>

            <span className="inventory-count">
              {produtos.length}{' '}
              {produtos.length === 1
                ? 'produto'
                : 'produtos'}
            </span>
          </div>

          {produtos.length === 0 ? (
            <p>Nenhum produto cadastrado.</p>
          ) : (
            <div className="inventory-list">
              {produtos.map((produto) => (
                <div
                  className="inventory-item"
                  key={produto.id}
                >
                  <div className="inventory-info">
                    <strong>{produto.name}</strong>

                    <span>
                      {produto.brand || 'Sem marca'}
                    </span>

                    <span>{produto.category}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-title">
            <div>
              <h2>Cadastrar produto</h2>
              <p>
                Adicione um novo produto ao catálogo do sistema.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div>
              <label htmlFor="product-name">
                Nome
              </label>

              <input
                id="product-name"
                type="text"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Ex.: Leite integral"
                required
              />
            </div>

            <div>
              <label htmlFor="product-brand">
                Marca
              </label>

              <input
                id="product-brand"
                type="text"
                value={brand}
                onChange={(event) =>
                  setBrand(event.target.value)
                }
                placeholder="Ex.: Itambé"
              />
            </div>

            <div>
              <label htmlFor="product-category">
                Categoria
              </label>

              <select
                id="product-category"
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
              >
                <option>Bebidas</option>
                <option>Laticínios</option>
                <option>Frutas</option>
                <option>Verduras e legumes</option>
                <option>Carnes</option>
                <option>Ovos</option>
                <option>Frios e embutidos</option>
                <option>Doces</option>
                <option>Molhos e condimentos</option>
                <option>Outros</option>
                <option>Não categorizado</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={salvando}
            >
              {salvando
                ? 'Cadastrando...'
                : 'Cadastrar produto'}
            </button>
          </form>
        </section>
      </main>
    </>
  )
}

export default Products