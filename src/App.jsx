import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
} from 'react-router-dom'

import { useEffect, useState } from 'react'

import Home from './pages/Home'
import Inventory from './pages/Inventory'
import Recipes from './pages/Recipes'
import System from './pages/System'
import UnknownProduct from './pages/UnknownProduct'

import './App.css'

import {
  getInventory,
  getProducts,
  getEvents,
  getUnknownProducts
} from './services/api'

import Products from './pages/Products'

import History from './pages/History'

import Pending from './pages/Pending'

function App() {
  const [inventario, setInventario] = useState([])
const [catalogo, setCatalogo] = useState([])
const [carregandoCatalogo, setCarregandoCatalogo] = useState(true)
const [erroCatalogo, setErroCatalogo] = useState(false)
const [carregandoInventario, setCarregandoInventario] = useState(true)
const [erroInventario, setErroInventario] = useState(false)
const [eventos, setEventos] = useState([])
const [carregandoEventos, setCarregandoEventos] = useState(true)
const [erroEventos, setErroEventos] = useState(false)
const [pendencias, setPendencias] = useState([])
const [carregandoPendencias, setCarregandoPendencias] = useState(true)
const [erroPendencias, setErroPendencias] = useState(false)

useEffect(() => {
  async function carregarInventario() {
    try {
      const data = await getInventory()
      setInventario(data)
      setErroInventario(false)
    } catch (error) {
      console.error('Erro ao carregar inventário:', error)
      setErroInventario(true)
    } finally {
      setCarregandoInventario(false)
    }
  }

  carregarInventario()
}, [])

async function carregarProdutos() {
  try {
    const data = await getProducts()
    setCatalogo(data)
    setErroCatalogo(false)
  } catch (error) {
    console.error('Erro ao carregar produtos:', error)
    setErroCatalogo(true)
  } finally {
    setCarregandoCatalogo(false)
  }
}

useEffect(() => {
  carregarProdutos()
}, [])

useEffect(() => {
  async function carregarEventos() {
    try {
      const data = await getEvents()
      setEventos(data)
      setErroEventos(false)
    } catch (error) {
      console.error('Erro ao carregar eventos:', error)
      setErroEventos(true)
    } finally {
      setCarregandoEventos(false)
    }
  }

  carregarEventos()
}, [])

async function carregarPendencias() {
  try {
    const data = await getUnknownProducts()
    setPendencias(data)
    setErroPendencias(false)
  } catch (error) {
    console.error('Erro ao carregar pendências:', error)
    setErroPendencias(true)
  } finally {
    setCarregandoPendencias(false)
  }
}

useEffect(() => {
  carregarPendencias()
}, [])

  const [produtos, setProdutos] = useState([
    {
      id: 1,
      nome: 'Leite',
      categoria: 'Laticínios',
      status: 'Disponível',
    },
    {
      id: 2,
      nome: 'Ovos',
      categoria: 'Proteínas',
      status: 'Disponível',
    },
    {
      id: 3,
      nome: 'Queijo',
      categoria: 'Laticínios',
      status: 'Disponível',
    },
    {
      id: 4,
      nome: 'Tomate',
      categoria: 'Hortaliças',
      status: 'Disponível',
    },
    {
      id: 5,
      nome: 'Iogurte',
      categoria: 'Laticínios',
      status: 'Disponível',
    },
  ])

  function adicionarProduto(novoProduto) {
    const produto = {
      id: Date.now(),
      nome: novoProduto.nome,
      categoria: novoProduto.categoria,
      status: 'Disponível',
    }

    setProdutos([...produtos, produto])
  }

  return (
    <BrowserRouter>
      <div className="app">
        <header className="header">
          <h1>Smart Fridge</h1>
          <p>Sua geladeira inteligente</p>
        </header>

        <Routes>
          <Route
            path="/"
            element={<Home produtos={produtos} />}
          />

          <Route
            path="/inventario"
            element={
              <Inventory
                produtos={inventario}
                carregando={carregandoInventario}
                erro={erroInventario}
              />
            }
          />

          <Route
            path="/receitas"
            element={<Recipes />}
          />

          <Route
            path="/sistema"
            element={<System />}
          />

          <Route
            path="/produtos"
            element={
              <Products
                produtos={catalogo}
                carregando={carregandoCatalogo}
                erro={erroCatalogo}
                recarregarProdutos={carregarProdutos}
              />
            }
          />

          <Route
            path="/historico"
            element={
              <History
                eventos={eventos}
                carregando={carregandoEventos}
                erro={erroEventos}
              />
            }
          />

          <Route
            path="/pendencias"
            element={
              <Pending
                pendencias={pendencias}
                produtos={catalogo}
                carregando={carregandoPendencias}
                erro={erroPendencias}
                recarregarPendencias={carregarPendencias}
              />
            }
          />

          <Route
            path="/produto-desconhecido"
            element={
              <UnknownProduct
                adicionarProduto={adicionarProduto}
              />
            }
          />
        </Routes>

        <nav className="bottom-nav">
          <NavLink to="/">Início</NavLink>
          <NavLink to="/inventario">Inventário</NavLink>
          <NavLink to="/receitas">Receitas</NavLink>
          <NavLink to="/sistema">Sistema</NavLink>
          <NavLink to="/produtos">Produtos</NavLink>
          <NavLink to="/historico">Histórico</NavLink>
          <NavLink to="/pendencias">Pendências</NavLink>
        </nav>
      </div>
    </BrowserRouter>
  )
}

export default App