import React, { useEffect, useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { reportsSummary } from '../../api';

// Fungsi bantuan untuk memformat tooltip Y-Axis sebagai Rupiah
const formatRupiah = (number) => {
    if (number === 0) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(number);
};

// Komponen Tooltip Kustom untuk menampilkan format Rupiah
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-md text-sm">
                <p className="font-semibold text-gray-700">{label}</p>
                {payload.map((item, index) => (
                    <p key={index} style={{ color: item.color }}>
                        {`${item.name}: ${formatRupiah(item.value)}`}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const SalesChart = () => {
    const [reportData, setReportData] = useState(null);
    // 1. Inisialisasi state loading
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
                // 2. Set loading ke false setelah fetching selesai (baik berhasil maupun gagal)
                setIsLoading(false);
            }
        };
        fetchReport();
    }, []);

    // --- LOGIKA PEMROSESAN DATA CHART ---
    let salesData = [];
    
    // Nilai target default (contoh, ganti dengan data real jika ada di API)
    const DEFAULT_TARGET = 0;

    if (reportData && reportData.salesChart) {
        const labels = reportData.salesChart.labels || [];
        const amounts = reportData.salesChart.amounts || [];
        
        salesData = labels.map((label, index) => ({
            name: label,
            penjualan: amounts[index] || 0,
            target: DEFAULT_TARGET, // Target tetap
        }));
    }

    // 3. Tampilkan indikator loading
    if (isLoading) {
        return (
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 flex justify-center items-center h-80">
                <p className="text-lg font-medium text-blue-500">
                    Memuat data penjualan...
                </p>
            </div>
        );
    }

    // Tampilkan pesan jika data kosong setelah loading selesai
    if (salesData.length === 0) {
        return (
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Penjualan Per Hari (Minggu Terakhir)</h2>
                <div className="flex justify-center items-center h-64">
                    <p className="text-gray-500">Data penjualan per hari tidak tersedia.</p>
                </div>
            </div>
        );
    }

    // 4. Tampilkan Chart jika data sudah siap
    return (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Penjualan Per Hari (Minggu Terakhir)</h2>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salesData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    
                    <XAxis dataKey="name" stroke="#9ca3af" />
                    
                    <YAxis 
                        stroke="#9ca3af" 
                        tickFormatter={formatRupiah}
                        domain={[0, 'auto']}
                    />
                    
                    <Tooltip content={<CustomTooltip />} />
                    
                    <Legend />
                    
                    <Bar dataKey="penjualan" fill="#3b82f6" radius={[8, 8, 0, 0]} name="Penjualan" />
                    
                    <Bar dataKey="target" fill="#10b981" radius={[8, 8, 0, 0]} opacity={0.5} name="Target" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default SalesChart;