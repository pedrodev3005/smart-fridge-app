const API_URL = import.meta.env.VITE_API_URL

export async function getHealth() {
  const response = await fetch(`${API_URL}/health`, {
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error('Erro ao acessar a API')
  }

  return response.json()
}

export async function getProducts() {
  const response = await fetch(`${API_URL}/products`, {
  cache: 'no-store',
})

  if (!response.ok) {
    throw new Error('Erro ao buscar produtos')
  }

  return response.json()
}

export async function getInventory() {
  const response = await fetch(`${API_URL}/inventory`, {
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error('Erro ao buscar inventário')
  }

  return response.json()
}

export async function getEvents() {
  const response = await fetch(`${API_URL}/events`, {
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error('Erro ao buscar eventos')
  }

  return response.json()
}

export async function getUnknownProducts() {
  const response = await fetch(`${API_URL}/unknown-products`, {
  cache: 'no-store',
})

  if (!response.ok) {
    throw new Error('Erro ao buscar pendências')
  }

  return response.json()
}

export async function getRecipeSuggestions() {
  const response = await fetch(`${API_URL}/recipes/suggestions`, {
  cache: 'no-store',
})

  if (!response.ok) {
    throw new Error('Erro ao buscar sugestões de receitas')
  }

  return response.json()
}

export async function createProduct(product) {
  const response = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(product),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)

    throw new Error(
      errorData?.detail?.message ||
      errorData?.detail ||
      'Erro ao cadastrar produto'
    )
  }

  return response.json()
}

export async function createInventoryMovement(movement) {
  const response = await fetch(`${API_URL}/inventory/movements`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(movement),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)

    throw new Error(
      errorData?.detail ||
      'Erro ao registrar movimentação'
    )
  }

  return response.json()
}

export async function createUnknownProduct(pending) {
  const response = await fetch(`${API_URL}/unknown-products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(pending),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)
    throw new Error(errorData?.detail || 'Erro ao criar pendência')
  }

  return response.json()
}

export async function resolveUnknownProduct(id, productId, quantity = 1) {
  const response = await fetch(`${API_URL}/unknown-products/${id}/resolve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      resolved_product_id: productId,
      resolved_quantity: quantity,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)
    throw new Error(errorData?.detail || 'Erro ao resolver pendência')
  }

  return response.json()
}

export async function dismissUnknownProduct(id) {
  const response = await fetch(`${API_URL}/unknown-products/${id}/dismiss`, {
    method: 'POST',
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)
    throw new Error(errorData?.detail || 'Erro ao descartar pendência')
  }

  return response.json()
}