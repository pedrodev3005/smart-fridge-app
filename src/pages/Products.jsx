import { useState } from 'react'
import {
  createProduct,
  createInventoryMovement
} from '../services/api'

function Products({ produtos, carregando, erro, recarregarProdutos }) {
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [category, setCategory] = useState('Não categorizado')
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    setSalvando(true)
    setMensagem('')

    try {
      await createProduct({
        name,
        brand: brand || null,
        category,
      })

      setMensagem('Produto cadastrado com sucesso.')
      setName('')
      setBrand('')
      setCategory('Não categorizado')

      await recarregarProdutos()
    } catch (error) {
      setMensagem(error.message)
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

  async function adicionarAoInventario(productId) {
    try {
        await createInventoryMovement({
        product_id: productId,
        movement_type: 'entry',
        quantity: 1,
        })

        alert('1 unidade adicionada ao inventário.')
    } catch (error) {
        alert(error.message)
    }
    }

  return (
    <main className="content">
      <section className="card">
        <div className="card-title">
          <div>
            <h2>Catálogo de produtos</h2>
            <p>Produtos conhecidos pelo sistema.</p>
          </div>

          <span className="inventory-count">
            {produtos.length} produtos
          </span>
        </div>

        {produtos.length === 0 ? (
          <p>Nenhum produto cadastrado.</p>
        ) : (
          <div className="inventory-list">
            {produtos.map((produto) => (
              <div className="inventory-item" key={produto.id}>
                <div className="inventory-info">
                  <strong>{produto.name}</strong>
                  <span>{produto.brand || 'Sem marca'}</span>
                  <span>{produto.category}</span>
                </div>

                <button
                    type="button"
                    onClick={() => adicionarAoInventario(produto.id)}
                    >
                    Adicionar 1 ao inventário
                    </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2>Cadastrar produto</h2>

        <form onSubmit={handleSubmit}>
          <div>
            <label>Nome</label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div>
            <label>Marca</label>
            <input
              type="text"
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
            />
          </div>

          <div>
            <label>Categoria</label>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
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

          <button type="submit" disabled={salvando}>
            {salvando ? 'Cadastrando...' : 'Cadastrar produto'}
          </button>
        </form>

        {mensagem && <p>{mensagem}</p>}
      </section>
    </main>
  )
}

export default Products