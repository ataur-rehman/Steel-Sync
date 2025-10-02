import React from 'react'
import ProductsPage from './components/ProductsPage'
import './components/ProductsPage.css'

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Business Management System</h1>
        <nav>
          <button className="nav-btn active">Products</button>
          <button className="nav-btn">Customers</button>
          <button className="nav-btn">Invoices</button>
        </nav>
      </header>
      <main>
        <ProductsPage />
      </main>
    </div>
  )
}

export default App
