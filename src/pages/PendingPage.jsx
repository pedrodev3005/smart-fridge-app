import { useState } from 'react'

import {
  createProduct,
  getProducts,
  resolveUnknownProduct,
  dismissUnknownProduct,
} from '../services/api'

import Toast from '../components/Toast'

const categorias = [
  'Bebidas',
  'Laticínios',
  'Frutas',
  'Verduras e legumes',
  'Carnes',
  'Ovos',
  'Frios e embutidos',
  'Doces',
  'Molhos e condimentos',
  'Outros',
  'Não categorizado',
]

function normalizar(valor) {
  return (valor || '').trim().toLocaleLowerCase('pt-BR')
}

function PendingPage({
  pendencias,
  produtos,
  carregando,
  erro,
  recarregarPendencias,
  recarregarInventario,
  recarregarEventos,
  recarregarProdutos,
}) {
  const [produtosSelecionados, setProdutosSelecionados] = useState({})
  const [produtosLocais, setProdutosLocais] = useState({})
  const [processando, setProcessando] = useState(null)

  const [novoProduto, setNovoProduto] = useState(null)

  const [toast, setToast] = useState({
    mensagem: '',
    tipo: 'sucesso',
  })

  const pendenciasAtivas = pendencias.filter(
    (pendencia) => pendencia.status === 'pending'
  )

  const produtosDisponiveis = [
    ...produtos,
    ...Object.values(produtosLocais).filter(
      (produto) =>
        !produtos.some((item) => item.id === produto.id)
    ),
  ]

  function selecionarProduto(id, produtoId) {
    setProdutosSelecionados((anteriores) => ({
      ...anteriores,
      [id]: produtoId,
    }))
  }

  function limparSelecao(id) {
    setProdutosSelecionados((anteriores) => {
      const atualizados = { ...anteriores }
      delete atualizados[id]
      return atualizados
    })
  }

  function guardarProduto(produto) {
    setProdutosLocais((anteriores) => ({
      ...anteriores,
      [produto.id]: produto,
    }))
  }

  function abrirCadastro(pendencia) {
    setNovoProduto({
      pendenciaId: pendencia.id,
      name: pendencia.detected_name || '',
      brand: pendencia.detected_brand || '',
      category: categorias.includes(pendencia.detected_category)
        ? pendencia.detected_category
        : 'Não categorizado',
    })
  }

  function alterarCampo(campo, valor) {
    setNovoProduto((anterior) => ({
      ...anterior,
      [campo]: valor,
    }))
  }

  async function finalizarResolucao(pendencia, produtoId) {
    await resolveUnknownProduct(
      pendencia.id,
      Number(produtoId),
      pendencia.quantity
    )

    await Promise.all([
      recarregarPendencias(),
      recarregarInventario(),
      recarregarEventos(),
    ])

    limparSelecao(pendencia.id)

    setNovoProduto((anterior) =>
      anterior?.pendenciaId === pendencia.id
        ? null
        : anterior
    )
  }

  async function resolverPendencia(pendencia) {
    const produtoSelecionado =
      produtosSelecionados[pendencia.id]

    if (!produtoSelecionado) {
      setToast({
        mensagem: 'Selecione um produto primeiro.',
        tipo: 'erro',
      })

      return
    }

    setProcessando(pendencia.id)

    try {
      await finalizarResolucao(
        pendencia,
        produtoSelecionado
      )

      setToast({
        mensagem: 'Pendência resolvida.',
        tipo: 'sucesso',
      })
    } catch (error) {
      setToast({
        mensagem: error.message,
        tipo: 'erro',
      })
    } finally {
      setProcessando(null)
    }
  }

  async function cadastrarEResolver(event, pendencia) {
    event.preventDefault()

    const nome = novoProduto.name.trim()
    const marca = novoProduto.brand.trim()

    if (nome.length < 2) {
      setToast({
        mensagem: 'Informe um nome válido para o produto.',
        tipo: 'erro',
      })

      return
    }

    setProcessando(pendencia.id)

    let produtoCadastrado = null

    try {
      const catalogoAtual = await getProducts()

      const existentes = catalogoAtual.filter(
        (produto) =>
          normalizar(produto.name) === normalizar(nome) &&
          normalizar(produto.brand) === normalizar(marca)
      )

      if (existentes.length > 0) {
        existentes.forEach(guardarProduto)

        if (existentes.length === 1) {
          selecionarProduto(
            pendencia.id,
            String(existentes[0].id)
          )
        }

        setNovoProduto(null)

        await recarregarProdutos()

        setToast({
          mensagem:
            'Esse produto já existe no catálogo. Confira a seleção e clique em Resolver.',
          tipo: 'erro',
        })

        return
      }

      produtoCadastrado = await createProduct({
        name: nome,
        brand: marca || null,
        category: novoProduto.category,
      })

      guardarProduto(produtoCadastrado)

      selecionarProduto(
        pendencia.id,
        String(produtoCadastrado.id)
      )

      setNovoProduto(null)

      await recarregarProdutos()

      await finalizarResolucao(
        pendencia,
        produtoCadastrado.id
      )

      setToast({
        mensagem: 'Produto cadastrado e pendência resolvida.',
        tipo: 'sucesso',
      })
    } catch (error) {
      if (produtoCadastrado) {
        setToast({
          mensagem:
            'Produto cadastrado, mas não foi possível confirmar a resolução. Verifique a pendência e tente resolver novamente.',
          tipo: 'erro',
        })
      } else {
        setToast({
          mensagem:
            error.message ||
            'Não foi possível concluir o cadastro.',
          tipo: 'erro',
        })
      }
    } finally {
      setProcessando(null)
    }
  }

  async function descartarPendencia(id) {
    setProcessando(id)

    try {
      await dismissUnknownProduct(id)

      await recarregarPendencias()

      limparSelecao(id)

      setNovoProduto((anterior) =>
        anterior?.pendenciaId === id
          ? null
          : anterior
      )

      setToast({
        mensagem: 'Pendência descartada.',
        tipo: 'sucesso',
      })
    } catch (error) {
      setToast({
        mensagem: error.message,
        tipo: 'erro',
      })
    } finally {
      setProcessando(null)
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
                  className="pending-entry"
                  key={pendencia.id}
                >
                  <div className="pending-item">
                    <div className="inventory-info">
                      <strong>
                        {pendencia.detected_name ||
                          'Produto não identificado'}
                      </strong>

                      {pendencia.detected_brand && (
                        <span>
                          {pendencia.detected_brand}
                        </span>
                      )}

                      {pendencia.detected_category && (
                        <span>
                          {pendencia.detected_category}
                        </span>
                      )}

                      <span>
                        Tipo:{' '}
                        {pendencia.movement_type === 'entry'
                          ? 'Entrada'
                          : 'Retirada'}
                      </span>

                      <span>
                        Quantidade: {pendencia.quantity}
                      </span>
                    </div>

                    <div className="pending-actions">
                      <label
                        htmlFor={`pending-product-${pendencia.id}`}
                      >
                        Identificar produto
                      </label>

                      <select
                        id={`pending-product-${pendencia.id}`}
                        value={
                          produtosSelecionados[pendencia.id] || ''
                        }
                        onChange={(event) =>
                          selecionarProduto(
                            pendencia.id,
                            event.target.value
                          )
                        }
                        disabled={processando !== null}
                      >
                        <option value="">
                          Selecione um produto existente
                        </option>

                        {produtosDisponiveis.map((produto) => (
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

                      <div className="pending-buttons">
                        <button
                          type="button"
                          disabled={processando !== null}
                          onClick={() =>
                            resolverPendencia(pendencia)
                          }
                        >
                          {processando === pendencia.id
                            ? 'Processando...'
                            : 'Resolver'}
                        </button>

                        <button
                          type="button"
                          className="pending-dismiss"
                          disabled={processando !== null}
                          onClick={() =>
                            descartarPendencia(pendencia.id)
                          }
                        >
                          Descartar
                        </button>
                      </div>

                      {pendencia.movement_type === 'entry' && (
                        <button
                          type="button"
                          className="pending-new-product"
                          disabled={processando !== null}
                          aria-expanded={
                            novoProduto?.pendenciaId === pendencia.id
                          }
                          onClick={() =>
                            novoProduto?.pendenciaId === pendencia.id
                              ? setNovoProduto(null)
                              : abrirCadastro(pendencia)
                          }
                        >
                          {novoProduto?.pendenciaId === pendencia.id
                            ? '− Fechar cadastro'
                            : '+ Cadastrar novo produto'}
                        </button>
                      )}
                    </div>
                  </div>

                  {novoProduto?.pendenciaId === pendencia.id && (
                    <div className="pending-new-form">
                      <h3>Novo produto</h3>

                      <p>
                        Confira as informações do produto
                        antes de cadastrá-lo no sistema.
                      </p>

                      <form
                        onSubmit={(event) =>
                          cadastrarEResolver(event, pendencia)
                        }
                      >
                        <div>
                          <label htmlFor="pending-new-name">
                            Nome
                          </label>

                          <input
                            id="pending-new-name"
                            type="text"
                            placeholder="Ex.: Coca-Cola"
                            value={novoProduto.name}
                            onChange={(event) =>
                              alterarCampo(
                                'name',
                                event.target.value
                              )
                            }
                            minLength={2}
                            maxLength={100}
                            disabled={processando !== null}
                            required
                          />
                        </div>

                        <div>
                          <label htmlFor="pending-new-brand">
                            Marca
                          </label>

                          <input
                            id="pending-new-brand"
                            type="text"
                            placeholder="Marca do produto (opcional)"
                            value={novoProduto.brand}
                            onChange={(event) =>
                              alterarCampo(
                                'brand',
                                event.target.value
                              )
                            }
                            maxLength={100}
                            disabled={processando !== null}
                          />
                        </div>

                        <div>
                          <label htmlFor="pending-new-category">
                            Categoria
                          </label>

                          <select
                            id="pending-new-category"
                            value={novoProduto.category}
                            onChange={(event) =>
                              alterarCampo(
                                'category',
                                event.target.value
                              )
                            }
                            disabled={processando !== null}
                          >
                            {categorias.map((categoria) => (
                              <option
                                key={categoria}
                                value={categoria}
                              >
                                {categoria}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="pending-form-buttons">
                          <button
                            type="submit"
                            disabled={processando !== null}
                          >
                            {processando === pendencia.id
                              ? 'Cadastrando...'
                              : 'Cadastrar e resolver pendência'}
                          </button>

                          <button
                            type="button"
                            className="pending-dismiss"
                            disabled={processando !== null}
                            onClick={() => setNovoProduto(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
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