import React from 'react';
import ProductTable from './components/ProductTable';

export default function App() {
  return (
    <div>
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h2>📦 Inventory Management</h2>
        </div>
      </header>
      <main className="container">
        <ProductTable />
      </main>
    </div>
  );
}
