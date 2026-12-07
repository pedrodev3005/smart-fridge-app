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
import Products from './pages/Products'
import History from './pages/History'
import PendingPage from './pages/PendingPage'
import More from './pages/More'

import {
  getInventory,
  getProducts,
  getEvents,
  getUnknownProducts,
} from './services/api'

import './App.css'

function App() {
  const [inventario, setInventario] = useState([])
  const [carregandoInventario, setCarregandoInventario] = useState(true)
  const [erroInventario, setErroInventario] = useState(false)

  const [catalogo, setCatalogo] = useState([])
  const [carregandoCatalogo, setCarregandoCatalogo] = useState(true)
  const [erroCatalogo, setErroCatalogo] = useState(false)

  const [eventos, setEventos] = useState([])
  const [carregandoEventos, setCarregandoEventos] = useState(true)
  const [erroEventos, setErroEventos] = useState(false)

  const [pendencias, setPendencias] = useState([])
  const [carregandoPendencias, setCarregandoPendencias] = useState(true)
  const [erroPendencias, setErroPendencias] = useState(false)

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
    let ativo = true
    let timer

    async function atualizarDados() {
      await Promise.all([
        carregarInventario(),
        carregarProdutos(),
        carregarEventos(),
        carregarPendencias(),
      ])

      if (ativo) {
        timer = setTimeout(atualizarDados, 10000)
      }
    }

    atualizarDados()

    return () => {
      ativo = false
      clearTimeout(timer)
    }
  }, [])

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
            element={
              <Home
                inventario={inventario}
                eventos={eventos}
                pendencias={pendencias}
                carregandoInventario={carregandoInventario}
                carregandoEventos={carregandoEventos}
                carregandoPendencias={carregandoPendencias}
              />
            }
          />

          <Route
            path="/inventario"
            element={
              <Inventory
                produtos={inventario}
                catalogo={catalogo}
                carregando={carregandoInventario}
                erro={erroInventario}
                recarregarInventario={carregarInventario}
                recarregarEventos={carregarEventos}
              />
            }
          />

          <Route
            path="/receitas"
            element={<Recipes />}
          />

          <Route
            path="/mais"
            element={
              <More
                pendencias={pendencias}
              />
            }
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
              <PendingPage
                pendencias={pendencias}
                produtos={catalogo}
                carregando={carregandoPendencias}
                erro={erroPendencias}
                recarregarPendencias={carregarPendencias}
                recarregarInventario={carregarInventario}
                recarregarEventos={carregarEventos}
                recarregarProdutos={carregarProdutos}
              />
            }
          />

          <Route
            path="/sistema"
            element={<System />}
          />
        </Routes>

        <nav className="bottom-nav">
          <NavLink to="/">Início</NavLink>
          <NavLink to="/inventario">Inventário</NavLink>
          <NavLink to="/receitas">Receitas</NavLink>
          <NavLink to="/mais">Mais</NavLink>
        </nav>
      </div>
    </BrowserRouter>
  )
}

export default App