import React, { useState, useEffect } from 'react';
import { createProducts, deleteProducts, getAllProducts, updateProducts } from '../api';


function generateSKU(prefix = 'PRD', length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let sku = prefix + '-';

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    sku += chars[randomIndex];
  }

  return sku;
}


const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '', code: '', price: '', stock: 0, category: '', description: '', cost_price: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  
  const fetchProducts = async () => {
    const data = await getAllProducts()
    setProducts(data);
    setLoading(false);
  };
  
  useEffect(() => { fetchProducts(); }, []);
  
  const handleSave = async () => {
    setError('');
    const payload = {
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
      cost_price: formData.cost_price ? Number(formData.cost_price) : null
    };

    try {
      if (editingId) {
        await updateProducts(editingId, payload.name, payload.code, payload.price, payload.stock, payload.category, payload.description, payload.cost_price)
      } else {
        await createProducts(payload.name, payload.code, payload.price, payload.stock, payload.category, payload.description, payload.cost_price)
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({ name: '', code: '', price: '', stock: 0, category: '', description: '', cost_price: '' });
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.error || 'Gagal simpan produk');
    }
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      code: product.code || '',
      price: product.price,
      stock: product.stock,
      category: product.category || '',
      description: product.description || '',
      cost_price: product.cost_price || ''
    });
    setEditingId(product.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus produk ini?')) {
      await deleteProducts(id)
      fetchProducts();
    }
  };
  
  const handleOpenAddForm = () => {
    setShowForm(true);
    setEditingId(null);
    setFormData({
      name: '',
      code: generateSKU(), // Auto generate SKU saat tambah produk
      price: '',
      stock: 0,
      category: '',
      description: '',
      cost_price: ''
    });
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  if (loading) return <div className="p-6">Loading...</div>;
  
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Kelola Produk</h1>
        <button
          onClick={handleOpenAddForm}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          + Tambah Produk
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-2xl">
            <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Produk' : 'Tambah Produk'}</h2>
            {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-4">{error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                placeholder="Nama Produk *"
                className="border p-2 rounded"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <div className="relative">
                <input
                  placeholder="Kode (SKU)"
                  className="border p-2 rounded w-full bg-gray-100 cursor-not-allowed"
                  value={formData.code}
                  disabled
                />
                <span className="absolute right-2 top-2 text-gray-400 text-sm">Auto</span>
              </div>
              <input
                placeholder="Harga Jual *"
                type="number"
                className="border p-2 rounded"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
              <input
                placeholder="Harga Beli"
                type="number"
                className="border p-2 rounded"
                value={formData.cost_price}
                onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
              />
              <input
                placeholder="Stok"
                type="number"
                className="border p-2 rounded"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
              />
              <input
                placeholder="Kategori"
                className="border p-2 rounded"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </div>
            <textarea
              placeholder="Deskripsi"
              className="border p-2 rounded w-full mb-4"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            ></textarea>

            <div className="flex gap-2">
              <button onClick={handleSave} className="bg-blue-600 text-white px-4 py-2 rounded">
                Simpan
              </button>
              <button onClick={() => setShowForm(false)} className="bg-gray-300 px-4 py-2 rounded">
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabel Produk */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">Nama</th>
                <th className="px-4 py-3 text-left">Kode</th>
                <th className="px-4 py-3 text-left">Harga</th>
                <th className="px-4 py-3 text-left">Stok</th>
                <th className="px-4 py-3 text-left">Kategori</th>
                <th className="px-4 py-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-gray-600">{p.code || '-'}</td>
                  <td className="px-4 py-3 font-semibold">{formatRupiah(p.price)}</td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3">{p.category || '-'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleEdit(p)} className="text-blue-600 mr-2">Edit</button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-600">Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Products;