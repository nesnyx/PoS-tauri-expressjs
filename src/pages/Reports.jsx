// pages/Reports.jsx
import React, { useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { reportsSummary, getTransactionDetail } from '../api';
import { invoke } from '@tauri-apps/api/core';

// Fungsi bantuan untuk memformat angka sebagai Rupiah
const formatRupiahForPrint = (angka) => {
    if (angka == null || angka === '') return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
};

// Tooltip Kustom (Recharts) untuk memformat Rupiah
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-2 border border-gray-300 rounded-lg shadow-md text-sm">
                <p className="font-semibold text-gray-700">{label}</p>
                {payload.map((item, index) => (
                    <p key={index} style={{ color: item.color }}>
                        {`${item.dataKey === 'penjualan' ? 'Penjualan' : item.dataKey}: ${formatRupiahForPrint(item.value)}`}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

// Komponen Placeholder/Skeleton untuk Stat Card
const StatCardSkeleton = () => (
    <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="h-8 bg-gray-300 rounded w-3/4 mb-1"></div>
    </div>
);

// Komponen Placeholder/Skeleton untuk Chart
const ChartSkeleton = () => (
    <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
        <div className="h-72 bg-gray-100 rounded"></div>
    </div>
);

// Komponen Placeholder/Skeleton untuk Tabel
const TableSkeleton = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 animate-pulse">
        <div className="p-5 border-b">
            <div className="h-5 bg-gray-200 rounded w-1/4"></div>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-gray-50">
                    <tr>
                        {Array(5).fill(0).map((_, i) => (
                            <th key={i} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {Array(5).fill(0).map((_, i) => (
                        <tr key={i}>
                            {Array(5).fill(0).map((_, j) => (
                                <td key={j} className="px-4 py-3 text-sm">
                                    <div className="h-4 bg-gray-100 rounded w-4/5"></div>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);


const Reports = () => {
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const res = await reportsSummary();
                if (res.data.success) {
                    setReportData(res.data.data);
                }
            } catch (error) {
                console.error('Gagal ambil laporan', error);
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, []);

    const formatRupiah = (angka) => {
        if (!angka && angka !== 0) return 'Rp 0';
        return formatRupiahForPrint(angka);
    };

    const exportCSV = async () => {
        try {
            const response = await fetch('http://localhost:3921/api/v1/reports/export');
            const csvText = await response.text();

            // Generate timestamp lengkap: YYYY-MM-DD_HH-MM-SS
            const now = new Date();
            const timestamp = now.toISOString()
                .slice(0, 19)
                .replace('T', '_')
                .replace(/:/g, '-');

            const filename = `laporan-${timestamp}.csv`;
            // Pastikan invoke('save_file', ...) tersedia di Tauri
            await invoke('save_file', { content: csvText, filename });
            alert(`✅ File CSV berhasil disimpan ke folder Downloads!\nNama file: ${filename}`);
        } catch (err) {
            console.error(err);
            alert("Gagal mengekspor laporan.");
        }
    };

    const openTransactionDetail = async (transactionId) => {
        setLoadingDetail(true);
        try {
            const res = await getTransactionDetail(transactionId);
            if (res.data.success) {
                setSelectedTransaction(res.data.data);
                setModalOpen(true);
            }
        } catch (error) {
            console.error('Gagal ambil detail transaksi', error);
            alert('Gagal memuat detail transaksi');
        } finally {
            setLoadingDetail(false);
        }
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedTransaction(null);
    };

    const printReceipt = () => {
        if (!selectedTransaction) return;
        // Di Tauri, window.print() aman dan langsung buka dialog print native
        window.print();
    };

    // --- Tampilkan Skeleton Loader jika loading ---
    if (loading) {
        return (
            <div className="p-6">
                <div className="flex justify-between items-center mb-6 animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-10 bg-green-200 rounded-lg w-32"></div>
                </div>

                {/* Stats Cards Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                </div>

                {/* Charts Skeleton */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <ChartSkeleton />
                    <ChartSkeleton />
                </div>

                {/* Transaksi Terbaru Skeleton */}
                <TableSkeleton />
            </div>
        );
    }

    // Pastikan data ada setelah loading selesai
    if (!reportData) {
        return <div className="p-6 text-center text-red-500">Gagal memuat data laporan.</div>;
    }

    // Destructure data setelah dipastikan ada
    const { stats, salesChart, topProducts, recentTransactions } = reportData;

    // Persiapan Data Chart
    const salesChartData = salesChart.labels.map((label, i) => ({
        name: label,
        penjualan: salesChart.amounts[i] || 0
    }));

    return (
        <div className="p-6">
            {/* --- AREA CETAK (TERSEMBUNYI SAAT LAYAR, MUNCUL SAAT PRINT) --- */}
            <div id="print-area" className="hidden">
                <div className="print-container w-[300px] mx-auto p-4 font-mono text-xs leading-relaxed">
                    <div className="text-center font-bold">POINTSALE</div>
                    <div className="text-center">Jl. Contoh No. 123</div>
                    {selectedTransaction && (
                        <>
                            <div className="text-center">
                                {new Date(selectedTransaction.created_at).toLocaleString('id-ID')}
                            </div>
                            <div className="text-center">No. Transaksi: {selectedTransaction.transaction_number}</div>

                            <hr className="my-2 border-dashed border-black" />

                            {selectedTransaction.items.map((item, i) => (
                                <div key={i} className="flex justify-between">
                                    <span>{item.quantity}x {item.product_name}</span>
                                    <span>{formatRupiahForPrint(item.total_price)}</span>
                                </div>
                            ))}

                            <hr className="my-2 border-dashed border-black" />

                            <div className="flex justify-between font-bold">
                                <span>TOTAL</span>
                                <span>{formatRupiahForPrint(selectedTransaction.total_amount)}</span>
                            </div>

                            {selectedTransaction.payment_method === 'cash' ? (
                                <>
                                    <div className="flex justify-between">
                                        <span>TUNAI</span>
                                        <span>{formatRupiahForPrint(selectedTransaction.payment_amount)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>KEMBALIAN</span>
                                        <span>{formatRupiahForPrint(selectedTransaction.change_amount)}</span>
                                    </div>
                                </>
                            ) : (
                                <div className="flex justify-between">
                                    <span>METODE</span>
                                    <span>{selectedTransaction.payment_method.toUpperCase()}</span>
                                </div>
                            )}

                            <hr className="my-2 border-dashed border-black" />
                            <div className="text-center italic mt-2">
                                Terima kasih telah berbelanja!<br />
                                Simpan struk ini untuk garansi/komplain.
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* --- UI UTAMA --- */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Laporan Penjualan</h1>
                <button
                    onClick={exportCSV}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                    📥 Ekspor CSV
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100">
                    <p className="text-gray-600 text-sm">Total Transaksi</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total_transactions}</p>
                </div>
                <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100">
                    <p className="text-gray-600 text-sm">Pendapatan</p>
                    <p className="text-2xl font-bold text-green-600">{formatRupiah(stats.total_revenue)}</p>
                </div>
                <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100">
                    <p className="text-gray-600 text-sm">Item Terjual</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.total_items_sold}</p>
                </div>
                <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100">
                    <p className="text-gray-600 text-sm">Produk Terjual</p>
                    <p className="text-2xl font-bold text-purple-600">{stats.total_products_sold}</p>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100">
                    <h3 className="font-semibold mb-4">Penjualan 7 Hari Terakhir</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={salesChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="name" stroke="#666" />
                            <YAxis stroke="#666" tickFormatter={(value) => `Rp${value / 1000}k`} />
                            {/* Menggunakan CustomTooltip yang telah disiapkan */}
                            <Tooltip content={<CustomTooltip />} />
                            <Line
                                type="monotone"
                                dataKey="penjualan"
                                stroke="#3b82f6"
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                activeDot={{ r: 6 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100">
                    <h3 className="font-semibold mb-4">Top Produk Berdasarkan Revenue</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={topProducts}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="product_name" stroke="#666" />
                            <YAxis stroke="#666" tickFormatter={(value) => `Rp${value / 1000}k`} />
                            {/* Menggunakan CustomTooltip yang telah disiapkan */}
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="total_revenue" fill="#10b981" radius={[4, 4, 0, 0]} name="Revenue" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Transaksi Terbaru */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                <div className="p-5 border-b">
                    <h3 className="font-semibold">Transaksi Terbaru</h3>
                </div>
                <div className="overflow-x-auto">
                    {recentTransactions?.length > 0 ? (
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">No. Transaksi</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Metode</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Waktu</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {recentTransactions.map((trx) => (
                                    <tr key={trx.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm font-mono text-blue-600">{trx.transaction_number}</td>
                                        <td className="px-4 py-3 text-sm font-semibold">{formatRupiah(trx.total_amount)}</td>
                                        <td className="px-4 py-3 text-sm">
                                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                                                {trx.payment_method}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-500">
                                            {new Date(trx.created_at).toLocaleString('id-ID')}
                                        </td>
                                        <td className="px-4 py-3 text-sm">
                                            <button
                                                onClick={() => openTransactionDetail(trx.id)}
                                                className="text-indigo-600 hover:text-indigo-900 font-medium disabled:opacity-50"
                                                disabled={loadingDetail} // Mencegah klik ganda saat memuat detail
                                            >
                                                {loadingDetail && selectedTransaction?.id === trx.id ? 'Memuat...' : 'Lihat Detail'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="p-5 text-center text-gray-500">Belum ada transaksi terbaru.</div>
                    )}
                </div>
            </div>

            {/* Modal Detail */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-5 border-b flex justify-between items-center">
                            <h2 className="text-xl font-bold">Detail Transaksi</h2>
                            <button
                                onClick={closeModal}
                                className="text-gray-500 hover:text-gray-700 text-2xl"
                            >
                                &times;
                            </button>
                        </div>

                        {loadingDetail ? (
                            <div className="p-8 text-center">Memuat detail...</div>
                        ) : selectedTransaction ? (
                            <div className="p-5">
                                {/* Detail Header */}
                                <div className="mb-4 text-sm text-gray-600 p-3 bg-gray-50 rounded-lg">
                                    <p><strong>No. Transaksi:</strong> <span className="font-mono text-gray-800">{selectedTransaction.transaction_number}</span></p>
                                    <p><strong>Kasir:</strong> {selectedTransaction.cashier}</p>
                                    <p><strong>Waktu:</strong> {new Date(selectedTransaction.created_at).toLocaleString('id-ID')}</p>
                                    <p><strong>Metode:</strong> <span className="font-semibold text-blue-600">{selectedTransaction.payment_method.toUpperCase()}</span></p>
                                </div>

                                <h3 className="font-semibold mb-3">Daftar Produk</h3>
                                {/* Daftar Produk */}
                                <div className="border rounded-lg overflow-hidden">
                                    {selectedTransaction.items?.length > 0 ? (
                                        <table className="w-full">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-2 text-left text-xs">Produk</th>
                                                    <th className="px-4 py-2 text-center text-xs">Qty</th>
                                                    <th className="px-4 py-2 text-right text-xs">Harga Satuan</th>
                                                    <th className="px-4 py-2 text-right text-xs">Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedTransaction.items.map((item, idx) => (
                                                    <tr key={idx} className="border-b last:border-0 hover:bg-gray-50">
                                                        <td className="px-4 py-2 text-sm">{item.product_name}</td>
                                                        <td className="px-4 py-2 text-center text-sm">{item.quantity}</td>
                                                        <td className="px-4 py-2 text-right text-sm">{formatRupiah(item.unit_price)}</td>
                                                        <td className="px-4 py-2 text-right text-sm font-medium">{formatRupiah(item.total_price)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            <tfoot className="font-bold bg-gray-100">
                                                <tr>
                                                    <td colSpan="3" className="px-4 py-2 text-right">Total:</td>
                                                    <td className="px-4 py-2 text-right text-lg text-green-700">{formatRupiah(selectedTransaction.total_amount)}</td>
                                                </tr>
                                                {selectedTransaction.payment_method === 'cash' && (
                                                    <>
                                                        <tr>
                                                            <td colSpan="3" className="px-4 py-2 text-right font-normal text-sm">Tunai:</td>
                                                            <td className="px-4 py-2 text-right font-normal text-sm">{formatRupiah(selectedTransaction.payment_amount)}</td>
                                                        </tr>
                                                        <tr>
                                                            <td colSpan="3" className="px-4 py-2 text-right font-normal text-sm">Kembalian:</td>
                                                            <td className="px-4 py-2 text-right font-normal text-sm">{formatRupiah(selectedTransaction.change_amount)}</td>
                                                        </tr>
                                                    </>
                                                )}
                                            </tfoot>
                                        </table>
                                    ) : (
                                        <p className="p-4 text-center text-gray-500">Tidak ada item</p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="p-8 text-center text-red-600">Data tidak tersedia</div>
                        )}

                        <div className="p-5 border-t flex justify-between">
                            <button
                                onClick={printReceipt}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-1"
                                disabled={!selectedTransaction}
                            >
                                🖨️ Cetak Struk
                            </button>
                            <button
                                onClick={closeModal}
                                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- CSS UNTUK PRINT --- */}
            <style jsx>{`
                @media print {
                    /* Sembunyikan semua UI */
                    body * {
                        visibility: hidden;
                    }

                    /* Tampilkan hanya area print */
                    #print-area,
                    #print-area * {
                        visibility: visible;
                    }

                    #print-area {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }

                    .print-container {
                        width: 300px !important;
                        margin: 0 auto !important;
                        font-family: 'Courier New', monospace !important;
                        font-size: 12px !important;
                        color: black !important; /* Pastikan teks berwarna hitam */
                    }

                    hr {
                        border-style: dashed !important;
                        border-color: black !important; /* Pastikan garis berwarna hitam */
                    }
                }
            `}</style>
        </div>
    );
};

export default Reports;