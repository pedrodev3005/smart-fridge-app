import { useEffect, useState } from 'react'
import { getRecipeSuggestions } from '../services/api'

function Recipes() {
  const [receitas, setReceitas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [receitaAberta, setReceitaAberta] = useState(null)

  async function carregarReceitas() {
    setCarregando(true)
    setErro('')

    try {
      const data = await getRecipeSuggestions()

      if (!Array.isArray(data)) {
        throw new Error('Resposta inesperada da API.')
      }

      setReceitas(data)
    } catch (error) {
      setErro(error.message)
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarReceitas()
  }, [])

  const receitasOrdenadas = [...receitas].sort(
    (a, b) =>
      Number(b.can_make) - Number(a.can_make) ||
      b.ingredients_available / b.ingredients_total -
        a.ingredients_available / a.ingredients_total
  )

  return (
    <main className="content">
      <section className="card">
        <div className="recipes-header">
          <div>
            <h2>Receitas</h2>

            <p>
              Sugestões com base nos produtos disponíveis
              na sua geladeira.
            </p>
          </div>

          <button
            type="button"
            onClick={carregarReceitas}
            disabled={carregando}
          >
            {carregando
              ? 'Atualizando...'
              : 'Atualizar sugestões'}
          </button>
        </div>
      </section>

      {carregando ? (
        <section className="card">
          <p>Buscando sugestões de receitas...</p>
        </section>
      ) : erro ? (
        <section className="card">
          <h2>Não foi possível carregar as receitas</h2>
          <p>{erro}</p>

          <button
            type="button"
            onClick={carregarReceitas}
          >
            Tentar novamente
          </button>
        </section>
      ) : receitas.length === 0 ? (
        <section className="card">
          <p>Nenhuma sugestão disponível no momento.</p>
        </section>
      ) : (
        receitasOrdenadas.map((receita) => (
          <section
            className="card recipe-card"
            key={receita.id}
          >
            <div className="recipe-heading">
              <h2>{receita.name}</h2>

              <span
                className={
                  receita.can_make
                    ? 'recipe-status recipe-ready'
                    : 'recipe-status recipe-missing'
                }
              >
                {receita.can_make
                  ? 'Pronta para preparar'
                  : 'Faltam ingredientes'}
              </span>
            </div>

            <div className="recipe-meta">
              <span>
                {receita.ingredients_available}/
                {receita.ingredients_total} ingredientes
              </span>

              {receita.estimated_calories != null && (
                <span>
                  {receita.estimated_calories} kcal estimadas
                </span>
              )}
            </div>

            <div className="recipe-progress">
              <div
                className="recipe-progress-fill"
                style={{
                  width: `${
                    receita.ingredients_total > 0
                      ? (
                          receita.ingredients_available /
                          receita.ingredients_total
                        ) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="recipe-ingredients">
              <h3>Ingredientes</h3>

              {receita.ingredients.map((ingrediente, index) => (
                <div
                  className="recipe-ingredient"
                  key={index}
                >
                  <span
                    className={
                      ingrediente.available
                        ? 'ingredient-available'
                        : 'ingredient-missing'
                    }
                  >
                    {ingrediente.available ? '✓' : '–'}
                  </span>

                  <span>{ingrediente.name}</span>

                  <small>
                    {ingrediente.available
                      ? 'Disponível'
                      : 'Em falta'}
                  </small>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="recipe-details-button"
              aria-expanded={receitaAberta === receita.id}
              onClick={() =>
                setReceitaAberta(
                  receitaAberta === receita.id
                    ? null
                    : receita.id
                )
              }
            >
              {receitaAberta === receita.id
                ? 'Ocultar modo de preparo'
                : 'Ver modo de preparo'}
            </button>

            {receitaAberta === receita.id && (
              <div className="recipe-instructions">
                <h3>Modo de preparo</h3>

                <ol>
                  {receita.instructions.map((passo, index) => (
                    <li key={index}>{passo}</li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        ))
      )}
    </main>
  )
}

export default Recipes