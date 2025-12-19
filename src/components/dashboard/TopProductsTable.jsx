import React, { useEffect, useState } from 'react';
import { reportsSummary } from '../../api';

// Fungsi bantuan untuk memformat angka sebagai Rupiah (dibiarkan di luar komponen)
const formatRupiahForPrint = (angka) => {
    // Pastikan angka tidak null, undefined, atau string kosong sebelum diformat
    if (angka == null || angka === '') return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
};


const TopProductsTable = () => {
    const [reportData, setReportData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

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
                // Pastikan loading dihentikan setelah fetching selesai
                setIsLoading(false);
            }
        };
        fetchReport();
    }, []);

    // --- MENGHAPUS FUNGSI DUPLIKAT formatRupiah ---
    // Karena formatRupiahForPrint sudah tersedia, kita akan menggunakannya secara langsung di JSX.
    
    // Tentukan data produk yang akan ditampilkan, default ke array kosong jika belum dimuat
    const products = reportData?.topProducts || [];

    // Tampilkan pesan loading
    if (isLoading) {
        return (
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 flex justify-center items-center h-40">
                <p className="text-gray-500">Memuat produk terlaris...</p>
            </div>
        );
    }

    // Tampilkan pesan jika data kosong setelah loading selesai
    if (products.length === 0 && !isLoading) {
        return (
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Produk Terlaris</h2>
                <p className="text-center text-gray-500 py-10">Belum ada data produk terlaris yang tersedia.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Produk Terlaris</h2>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-gray-200">
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Nama Produk</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Penjualan (Unit)</th> {/* Diperjelas */}
                            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Revenue</th>
                            <th className="text-center py-3 px-4 text-sm font-semibold text-gray-600">Perubahan</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((product, idx) => (
                            <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="py-3 px-4 text-sm text-gray-900">{product.product_name}</td>
                                <td className="py-3 px-4 text-sm text-gray-700">{product.total_sold} unit</td>
                                {/* Menggunakan formatRupiahForPrint secara langsung */}
                                <td className="py-3 px-4 text-sm font-semibold text-gray-900 text-right">{formatRupiahForPrint(product.total_revenue)}</td>
                                <td className="py-3 px-4 text-sm text-center">
                                    {/* Catatan: Karena data perubahan (change rate) tidak ada di API, 
                                        label ini masih bersifat placeholder. */}
                                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                                        ↑ 5% 
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TopProductsTable;