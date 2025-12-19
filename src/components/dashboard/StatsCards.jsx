import React, { useEffect, useState } from 'react';
import { Wallet, ShoppingCart, Package, Clock } from 'lucide-react';
import { getAllProducts, reportsSummary } from '../../api';

// Fungsi bantuan untuk memformat angka sebagai Rupiah
const formatRupiah = (number) => {
    // Menambahkan pengecekan null/undefined/0 untuk kehati-hatian
    if (number == null || isNaN(number)) return 'Rp 0';

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(number);
};

const StatsCards = () => {
    const [products, setProducts] = useState([]);
    const [reportData, setReportData] = useState(null); // Menyimpan ringkasan laporan keseluruhan
    const [isLoading, setIsLoading] = useState(true); // 1. Tambahkan state loading
    const [todayStats, setTodayStats] = useState({
        totalAmount: 0,
        transactionCount: 0,
        paymentMethods: {}
    });

    const fetchProducts = async () => {
        try {
            const data = await getAllProducts();
            setProducts(data);
        } catch (error) {
            console.error("Gagal mengambil produk:", error);
            setProducts([]);
        }
    };

    const filterTodayTransactions = (transactions) => {
        if (!transactions || transactions.length === 0) {
            return { total: 0, count: 0, methods: {} };
        }

        const today = new Date().toISOString().split('T')[0];

        const todayTransactions = transactions.filter(trx => {
            const trxDate = trx.created_at.split(' ')[0];
            return trxDate === today;
        });

        const total = todayTransactions.reduce((sum, trx) => sum + trx.total_amount, 0);
        const count = todayTransactions.length;
        const methods = {};
        todayTransactions.forEach(trx => {
            if (trx.payment_method) {
                methods[trx.payment_method] = (methods[trx.payment_method] || 0) + 1;
            }
        });

        return { total, count, methods };
    };

    useEffect(() => {
        const fetchReportAndProducts = async () => {
            try {
                // Fetch laporan
                const res = await reportsSummary();
                if (res.data.success) {
                    const data = res.data.data;
                    setReportData(data);
                    
                    const calculatedTodayStats = filterTodayTransactions(data.recentTransactions);
                    
                    setTodayStats({
                        totalAmount: calculatedTodayStats.total,
                        transactionCount: calculatedTodayStats.count,
                        paymentMethods: calculatedTodayStats.methods
                    });
                }

                // Fetch produk
                await fetchProducts();

            } catch (error) {
                console.error('Gagal memuat data dashboard', error);
            } finally {
                // 2. Set loading ke false setelah semua fetching selesai
                setIsLoading(false);
            }
        };

        fetchReportAndProducts();
    }, []);

    // Akses total revenue dari reportData (data keseluruhan)
    const totalSales = reportData?.stats?.total_revenue || 0; 

    // Daftar kartu stat (menggunakan data placeholder jika isLoading true)
    const cards = [
        { 
            title: 'Total Revenue Keseluruhan', 
            value: formatRupiah(totalSales), 
            change: 'Data Keseluruhan', 
            icon: Wallet, 
            color: 'text-blue-500' 
        },
        { 
            title: 'Penjualan Hari Ini', 
            value: formatRupiah(todayStats.totalAmount), 
            change: todayStats.transactionCount > 0 ? `Dari ${todayStats.transactionCount} Transaksi` : 'Belum Ada Transaksi', 
            icon: Clock, 
            color: 'text-purple-500' 
        },
        { 
            title: 'Transaksi Hari Ini', 
            value: todayStats.transactionCount, 
            change: 'Jumlah Transaksi', 
            icon: ShoppingCart, 
            color: 'text-green-500' 
        },
        { 
            title: 'Produk Tersedia', 
            value: products.length, 
            change: 'Jumlah Varian Produk', 
            icon: Package, 
            color: 'text-orange-500' 
        },
    ];

    // 3. Tampilkan Loading State
    if (isLoading) {
        // Tampilkan placeholder yang disesuaikan dengan layout 4 kolom
        return (
            <div className="grid grid-cols-4 gap-6 mb-4">
                {Array(4).fill(0).map((_, i) => (
                    <div key={i} className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 animate-pulse">
                        <div className="flex items-center justify-between mb-4">
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            <div className="w-5 h-5 bg-gray-300 rounded-full"></div>
                        </div>
                        <div className="h-8 bg-gray-300 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                    </div>
                ))}
            </div>
        );
    }

    // Tampilkan Kartu Stats setelah loading selesai
    return (
        <div className="grid grid-cols-4 gap-6 mb-4">
            {cards.map((card, i) => {
                const Icon = card.icon;
                
                let changeTextColor = 'text-gray-500';
                if (card.change.includes('Belum Ada Transaksi')) {
                    changeTextColor = 'text-red-500';
                } else if (card.change.includes('Dari')) {
                    changeTextColor = 'text-green-600';
                }

                return (
                    <div key={i} className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-600 text-sm font-medium">{card.title}</h3>
                            <Icon className={`w-5 h-5 ${card.color}`} />
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{card.value}</p>
                        <p className={`text-xs mt-2 ${changeTextColor}`}>
                            {card.change}
                        </p>
                    </div>
                );
            })}
        </div>
    );
};

export default StatsCards;