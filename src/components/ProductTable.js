import React, { useEffect, useState } from 'react';
import { getProducts, searchProducts, updateProduct, importProducts, exportProducts, getProductHistory, deleteProduct, createProduct } from '../api';
import Toast from './Toast';
import AddProductModal from './AddProductModal';

export default function ProductTable() {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [selectedProductHistory, setSelectedProductHistory] = useState(null);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [toast, setToast] = useState({ message: '', type: 'info' });
  const [loading, setLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => { fetchProducts(); }, []);

  function fetchProducts() {
    setLoading(true);
    getProducts().then(r => {
      setAllProducts(r.data);
      setProducts(r.data);
      setQuery('');
      setSelectedCategory('');
      setLoading(false);
    }).catch(err => {
      setToast({ message: 'Failed to load products', type: 'error' });
      setLoading(false);
    });
  }

  function handleSearch(e) {
    const v = e.target.value;
    setQuery(v);
    if (!v) {
      // If search is cleared, show filtered by category or all
      if (selectedCategory) {
        setProducts(allProducts.filter(p => p.category === selectedCategory));
      } else {
        setProducts(allProducts);
      }
      return;
    }
    searchProducts(v).then(r => {
      // Filter search results by selected category if any
      const results = selectedCategory ? r.data.filter(p => p.category === selectedCategory) : r.data;
      setProducts(results);
    }).catch(() => setToast({ message: 'Search failed', type: 'error' }));
  }

  function handleCategoryChange(e) {
    const c = e.target.value;
    setSelectedCategory(c);
    if (!c) {
      // All categories selected
      setProducts(allProducts);
    } else {
      // Filter by category
      const filtered = allProducts.filter(p => p.category === c);
      setProducts(filtered);
    }
    setQuery(''); // Clear search when category changes
  }

  function startEdit(p) {
    setEditingId(p.id);
    setEditValues({ name: p.name, unit: p.unit, category: p.category, brand: p.brand, stock: p.stock, status: p.status, image: p.image });
  }

  function cancelEdit() { setEditingId(null); setEditValues({}); }

  function saveEdit(id) {
    if (!editValues.name.trim()) {
      setToast({ message: 'Product name is required', type: 'error' });
      return;
    }
    if (editValues.stock < 0) {
      setToast({ message: 'Stock cannot be negative', type: 'error' });
      return;
    }
    updateProduct(id, editValues).then(r => {
      setProducts(products.map(p => p.id === id ? r.data : p));
      setEditingId(null);
      setToast({ message: 'Product updated successfully', type: 'success' });
    }).catch(err => {
      setToast({ message: err.response?.data?.error || 'Save failed', type: 'error' });
    });
  }

  function handleDelete(id) {
    if (!window.confirm('Are you sure?')) return;
    deleteProduct(id).then(() => {
      setProducts(products.filter(p => p.id !== id));
      setToast({ message: 'Product deleted', type: 'success' });
    }).catch(() => setToast({ message: 'Delete failed', type: 'error' }));
  }

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('csvFile', file);
    importProducts(fd).then(res => {
      setToast({ message: `Added ${res.data.added}, skipped ${res.data.skipped}`, type: 'success' });
      fetchProducts();
    }).catch(err => {
      setToast({ message: 'Import failed', type: 'error' });
    });
    e.target.value = '';
  }

  function handleExport() {
    exportProducts().then(res => {
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'products.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      setToast({ message: 'Export successful', type: 'success' });
    }).catch(() => setToast({ message: 'Export failed', type: 'error' }));
  }

  function viewHistory(product) {
    setSelectedProductHistory(product);
    getProductHistory(product.id).then(r => setHistoryLogs(r.data)).catch(() => setToast({ message: 'Failed to load history', type: 'error' }));
  }

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

  return (
    <div>
      <Toast message={toast.message} type={toast.type} />
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => { setSelectedCategory(''); setQuery(''); fetchProducts(); setIsAddModalOpen(false); setToast({ message: 'Product added successfully', type: 'success' }); }}
      />

      {loading && <div style={{ textAlign: 'center', padding: '20px' }}>Loading...</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, flex: 1, minWidth: '250px' }}>
          <input
            placeholder="Search by name..."
            value={query}
            onChange={handleSearch}
            style={{ flex: 1, padding: '8px 12px' }}
          />
          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            style={{ padding: '8px 12px' }}
          >
            <option value="">All Categories</option>
            {[...new Set(allProducts.map(p => p.category).filter(Boolean))].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-primary" onClick={() => setIsAddModalOpen(true)}>Add New</button>
          <label className="btn btn-primary" style={{ cursor: 'pointer', margin: 0 }}>
            Import
            <input type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFile} />
          </label>
          <button className="btn btn-primary" onClick={handleExport}>Export</button>
        </div>
      </div>

      {products.length === 0 && !loading && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
          No products found. Try adding one or importing a CSV.
        </div>
      )}

      {products.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Unit</th>
              <th>Category</th>
              <th>Brand</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td>{p.image ? <img src={p.image} alt={p.name} style={{ width: 40, height: 40, objectFit: 'cover' }} /> : '—'}</td>
                <td>{editingId === p.id ? <input value={editValues.name} onChange={e => setEditValues({...editValues, name: e.target.value})} style={{ width: '100%' }} /> : p.name}</td>
                <td>{editingId === p.id ? <input value={editValues.unit || ''} onChange={e => setEditValues({...editValues, unit: e.target.value})} /> : p.unit}</td>
                <td>{editingId === p.id ? <input value={editValues.category || ''} onChange={e => setEditValues({...editValues, category: e.target.value})} /> : p.category}</td>
                <td>{editingId === p.id ? <input value={editValues.brand || ''} onChange={e => setEditValues({...editValues, brand: e.target.value})} /> : p.brand}</td>
                <td>{editingId === p.id ? <input type="number" value={editValues.stock} onChange={e => setEditValues({...editValues, stock: parseInt(e.target.value)})} /> : p.stock}</td>
                <td>{p.stock === 0 ? <span className="status-out">Out of Stock</span> : <span className="status-in">In Stock</span>}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  {editingId === p.id ? (
                    <>
                      <button className="btn btn-primary" onClick={() => saveEdit(p.id)} style={{ marginRight: '4px' }}>Save</button>
                      <button className="btn" onClick={cancelEdit}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button className="btn" onClick={() => startEdit(p)} style={{ marginRight: '4px' }}>Edit</button>
                      <button className="btn" onClick={() => viewHistory(p)} style={{ marginRight: '4px' }}>History</button>
                      <button className="btn btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedProductHistory && (
        <div className="sidebar">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>History: {selectedProductHistory.name}</h3>
            <button className="btn" onClick={() => setSelectedProductHistory(null)}>✕</button>
          </div>
          {historyLogs.length === 0 ? (
            <p style={{ color: '#6b7280' }}>No history records</p>
          ) : (
            <ul>
              {historyLogs.map(h => (
                <li key={h.id}>
                  <div><strong>{new Date(h.timestamp).toLocaleString()}</strong></div>
                  <div>Old Stock: {h.old_stock} → New: {h.new_stock}</div>
                  <div>By: {h.changed_by}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
