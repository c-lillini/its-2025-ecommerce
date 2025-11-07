import { NavLink, Navigate, Route, Routes } from 'react-router-dom'

import CatalogPage from './pages/CatalogPage'
import OrderPage from './pages/OrderPage'

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">ITS 2025 - Ecommerce</p>
          <h1>Gestione catalogo e ordini</h1>
        </div>
        <nav className="app-nav">
          <NavLink to="/catalogo" className={({ isActive }) => (isActive ? 'active' : '')}>
            Catalogo prodotti
          </NavLink>
          <NavLink to="/ordini" className={({ isActive }) => (isActive ? 'active' : '')}>
            Inserisci ordine
          </NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/catalogo" replace />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/ordini" element={<OrderPage />} />
          <Route path="*" element={<Navigate to="/catalogo" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
