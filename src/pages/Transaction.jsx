// pages/Transaksi.jsx
import React, { useState, useEffect, useRef } from 'react';
import { getAllProducts, createTransactions } from "../api"

const Transaction = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [sessions, setSessions] = useState([]); // [{ id, name, cart, paymentMethod, cashGiven }]
    const [activeSessionId, setActiveSessionId] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const receiptRef = useRef();

    // Ambil produk
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await getAllProducts()
                setProducts(res);
                setFilteredProducts(res);
            } catch (error) {
                console.error('Gagal ambil produk', error);
            }
        };
        fetchProducts();
    }, []);

    // Filter produk
    useEffect(() => {
        if (!search.trim()) {
            setFilteredProducts(products);
        } else {
            const term = search.toLowerCase();
            setFilteredProducts(
                products.filter(p =>
                    p.name.toLowerCase().includes(term) ||
                    (p.code && p.code.toLowerCase().includes(term))
                )
            );
        }
    }, [search, products]);

    // Buat sesi baru
    const createNewSession = () => {
        const newId = Date.now();
        const newName = `Transaction ${sessions.length + 1}`;
        const newSession = {
            id: newId,
            name: newName,
            cart: [],
            paymentMethod: 'cash',
            cashGiven: ''
        };
        setSessions(prev => [...prev, newSession]);
        setActiveSessionId(newId);
    };

    // Tambah ke keranjang sesi aktif
    const addToCart = (product) => {
        if (!activeSessionId) {
            createNewSession();
            setTimeout(() => addToCart(product), 100);
            return;
        }

        setSessions(prev =>
            prev.map(session =>
                session.id === activeSessionId
                    ? {
                        ...session,
                        cart: (() => {
                            const existing = session.cart.find(item => item.id === product.id);
                            if (existing) {
                                return session.cart.map(item =>
                                    item.id === product.id
                                        ? { ...item, quantity: item.quantity + 1, total_price: (item.quantity + 1) * item.unit_price }
                                        : item
                                );
                            } else {
                                return [
                                    ...session.cart,
                                    {
                                        id: product.id,
                                        product_id: product.id,
                                        product_name: product.name,
                                        product_code: product.code,
                                        quantity: 1,
                                        unit_price: product.price,
                                        total_price: product.price
                                    }
                                ];
                            }
                        })()
                    }
                    : session
            )
        );
    };

    // Ubah quantity
    const updateQuantity = (id, newQty) => {
        if (newQty < 1) return;
        setSessions(prev =>
            prev.map(session =>
                session.id === activeSessionId
                    ? {
                        ...session,
                        cart: session.cart.map(item =>
                            item.id === id
                                ? { ...item, quantity: newQty, total_price: newQty * item.unit_price }
                                : item
                        )
                    }
                    : session
            )
        );
    };

    // Hapus item
    const removeFromCart = (id) => {
        setSessions(prev =>
            prev.map(session =>
                session.id === activeSessionId
                    ? { ...session, cart: session.cart.filter(item => item.id !== id) }
                    : session
            )
        );
    };

    // Ganti metode bayar
    const setPaymentMethod = (method) => {
        setSessions(prev =>
            prev.map(session =>
                session.id === activeSessionId ? { ...session, paymentMethod: method } : session
            )
        );
    };

    // Ganti jumlah tunai
    const setCashGiven = (value) => {
        setSessions(prev =>
            prev.map(session =>
                session.id === activeSessionId ? { ...session, cashGiven: value } : session
            )
        );
    };

    // Ambil sesi aktif
    const activeSession = sessions.find(s => s.id === activeSessionId);
    const cart = activeSession?.cart || [];
    const paymentMethod = activeSession?.paymentMethod || 'cash';
    const cashGiven = activeSession?.cashGiven || '';
    const totalAmount = cart.reduce((sum, item) => sum + item.total_price, 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cashGivenNum = parseFloat(cashGiven) || 0;
    const change = cashGivenNum - totalAmount;

    // Selesaikan transaksi
    const handlePayment = async () => {
        if (!activeSession || cart.length === 0) return;
        if (paymentMethod === 'cash' && cashGivenNum < totalAmount) {
            alert('Pembayaran tidak cukup!');
            return;
        }

        setIsProcessing(true);
        try {
            const paymentAmount = paymentMethod === 'cash' ? cashGivenNum : totalAmount;


            const res = await createTransactions(cart, paymentMethod, paymentAmount)
            if (res.data.success) {
                setSuccessMessage(`✅ Berhasil! No. Transaksi: ${res.data.transaction_number}`);
                // Hapus sesi yang sudah dibayar
                setSessions(prev => prev.filter(s => s.id !== activeSessionId));
                setActiveSessionId(null);
                setSearch('');
            }
        } catch (error) {
            alert('Gagal menyimpan transaksi: ' + (error.response?.data?.error || 'Error tidak diketahui'));
        } finally {
            setIsProcessing(false);
        }
    };

    // Simpan sementara (belum bayar)
    const saveSession = () => {
        if (!activeSession || cart.length === 0) return;
        alert(`Transaksi untuk "${activeSession.name}" disimpan sementara. Layani customer lain!`);
        setActiveSessionId(null);
    };

    const formatRupiah = (angka) => {
        if (angka == null) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(angka);
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Transaction</h1>
                {successMessage && (
                    <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg animate-pulse">
                        {successMessage}
                    </div>
                )}
            </div>

            {/* Tab Sessions */}
            <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
                {sessions.length === 0 ? (
                    <button
                        onClick={createNewSession}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                    >
                        + Transaksi Baru
                    </button>
                ) : (
                    <>
                        {sessions.map((session) => (
                            <button
                                key={session.id}
                                onClick={() => setActiveSessionId(session.id)}
                                className={`px-4 py-2 rounded-lg whitespace-nowrap ${activeSessionId === session.id
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                                    }`}
                            >
                                {session.name} ({session.cart.reduce((sum, i) => sum + i.quantity, 0)} item)
                            </button>
                        ))}
                        <button
                            onClick={createNewSession}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 ml-2"
                        >
                            + Tambah
                        </button>
                    </>
                )}
            </div>

            {activeSessionId === null && sessions.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-center">
                    <p>Pilih customer di atas untuk lanjutkan transaksi, atau tambah customer baru.</p>
                </div>
            )}

            {activeSessionId !== null && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* KIRI: Produk */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
                            <input
                                type="text"
                                placeholder="Cari produk..."
                                className="w-full p-3 border border-gray-300 rounded-lg"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4 max-h-[500px] overflow-y-auto">
                                {filteredProducts.map((product) => (
                                    <div
                                        key={product.id}
                                        onClick={() => addToCart(product)}
                                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md cursor-pointer"
                                    >
                                        <h3 className="font-semibold">{product.name}</h3>
                                        {product.code && <p className="text-xs text-gray-500">Kode: {product.code}</p>}
                                        <p className="text-lg font-bold text-blue-600 mt-1">{formatRupiah(product.price)}</p>
                                        <p className="text-sm text-gray-600">Stok: {product.stock}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* KANAN: Keranjang */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 h-fit">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold">Keranjang: {activeSession?.name}</h2>
                            <button
                                onClick={() => {
                                    setSessions(prev => prev.filter(s => s.id !== activeSessionId));
                                    setActiveSessionId(null);
                                }}
                                className="text-red-500 text-sm"
                            >
                                Tutup
                            </button>
                        </div>

                        {cart.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">Keranjang kosong</p>
                        ) : (
                            <>
                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 mb-4">
                                    {cart.map((item) => (
                                        <div key={item.id} className="flex items-center justify-between border-b pb-2">
                                            <div>
                                                <h3 className="font-medium">{item.product_name}</h3>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center"
                                                    >
                                                        -
                                                    </button>
                                                    <span className="w-8 text-center">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold">{formatRupiah(item.total_price)}</p>
                                                <button
                                                    onClick={() => removeFromCart(item.id)}
                                                    className="text-red-500 text-xs mt-1"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t pt-4 space-y-3">
                                    <div className="flex justify-between">
                                        <span className="font-semibold">Total:</span>
                                        <span className="font-bold text-lg text-green-600">{formatRupiah(totalAmount)}</span>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium">Metode Pembayaran</label>
                                        <select
                                            value={paymentMethod}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            className="w-full p-2 border border-gray-300 rounded"
                                        >
                                            <option value="cash">Tunai</option>
                                            <option value="qris">QRIS</option>
                                            <option value="transfer">Transfer</option>
                                        </select>
                                    </div>

                                    {paymentMethod === 'cash' && (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium">Jumlah Tunai</label>
                                            <input
                                                type="number"
                                                value={cashGiven}
                                                onChange={(e) => setCashGiven(e.target.value)}
                                                className="w-full p-2 border border-gray-300 rounded"
                                                placeholder="Masukkan jumlah"
                                            />
                                            {cashGivenNum > 0 && (
                                                <div className="text-sm">
                                                    <p>Kembalian: <span className={change >= 0 ? 'text-green-600' : 'text-red-600'}>{formatRupiah(change)}</span></p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div className="flex gap-2">
                                        <button
                                            onClick={saveSession}
                                            className="flex-1 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg"
                                        >
                                            Simpan Sementara
                                        </button>
                                        <button
                                            onClick={handlePayment}
                                            disabled={isProcessing || cart.length === 0}
                                            className={`flex-1 py-2 rounded-lg font-bold ${isProcessing ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700 text-white'
                                                }`}
                                        >
                                            {isProcessing ? 'Memproses...' : 'Bayar'}
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Struk (untuk print) - bisa dikembangkan lebih lanjut */}
        </div>
    );
};

export default Transaction;