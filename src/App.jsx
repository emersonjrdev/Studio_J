import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './store/auth'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Toasts from './components/Toasts'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Clientes from './pages/Clientes'
import Comanda from './pages/Comanda'
import Agenda from './pages/Agenda'
import EstoqueUso from './pages/EstoqueUso'
import EstoqueLoja from './pages/EstoqueLoja'
import Financeiro from './pages/Financeiro'

function Shell({ children }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  )
}

export default function App() {
  const init = useAuth((s) => s.init)

  useEffect(() => {
    init()
  }, [init])

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Shell><Dashboard /></Shell>} />
        <Route path="/clientes" element={<Shell><Clientes /></Shell>} />
        <Route path="/clientes/:id" element={<Shell><Comanda /></Shell>} />
        <Route path="/agenda" element={<Shell><Agenda /></Shell>} />
        <Route path="/estoque-uso" element={<Shell><EstoqueUso /></Shell>} />
        <Route path="/estoque-loja" element={<Shell><EstoqueLoja /></Shell>} />
        <Route
          path="/financeiro"
          element={
            <ProtectedRoute adminOnly>
              <Layout>
                <Financeiro />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toasts />
    </>
  )
}
