// routes/reportRoutes.js
import express from "express";
import { getDB } from "../db/db.js";

export const reports = express.Router();


reports.get("/summary", async (req, res) => {
  try {
    const db = await getDB();

    // Hitung statistik
    const [stats] = await db.all(`
      SELECT
        (SELECT COUNT(*) FROM transactions) AS total_transactions,
        (SELECT SUM(total_amount) FROM transactions) AS total_revenue,
        (SELECT SUM(total_items) FROM transactions) AS total_items_sold,
        (SELECT COUNT(DISTINCT product_id) FROM transaction_items) AS total_products_sold
    `);

    // Penjualan 7 hari terakhir
    const sales7Days = await db.all(`
      SELECT 
        date(created_at) as date,
        SUM(total_amount) as amount
      FROM transactions
      WHERE created_at >= date('now', '-7 days')
      GROUP BY date(created_at)
      ORDER BY date(created_at)
    `);

    // Generate data untuk 7 hari (isi 0 jika tidak ada transaksi)
    const today = new Date();
    const labels = [];
    const amounts = [];
    const dateMap = new Map(sales7Days.map(s => [s.date, s.amount]));

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][date.getDay()];
      labels.push(`${dayName}`);
      amounts.push(dateMap.get(dateStr) || 0);
    }

    // Produk terlaris
    const topProducts = await db.all(`
      SELECT 
        product_name,
        SUM(quantity) as total_sold,
        SUM(total_price) as total_revenue
      FROM transaction_items
      GROUP BY product_name
    `);

    // Transaksi terbaru
    const recentTransactions = await db.all(`
      SELECT 
      t.id,
        t.transaction_number,
        t.total_amount,
        t.payment_method,
        t.created_at
      FROM transactions t
      ORDER BY t.created_at DESC
    `);

    res.json({
      success: true,
      data: {
        stats,
        salesChart: { labels, amounts },
        topProducts,
        recentTransactions
      }
    });
  } catch (error) {
    console.error("Error fetching report:", error);
    res.status(500).json({ success: false, error: "Gagal mengambil laporan" });
  }
});


reports.get("/export", async (req, res) => {
  try {
    const db = await getDB();
    const transactions = await db.all(`
      SELECT 
        t.transaction_number,
        t.total_amount,
        t.total_items,
        t.payment_method,
        t.created_at
      FROM transactions t
      ORDER BY t.created_at DESC
    `);

    // Buat CSV
    const csvContent = [
      ["No. Transaksi", "Total", "Item", "Metode", "Waktu"],
      ...transactions.map(t => [
        t.transaction_number,
        t.total_amount,
        t.total_items,
        t.payment_method,
        new Date(t.created_at).toLocaleString('id-ID'),
      ])
    ].map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=laporan-transaksi.csv');
    res.send(csvContent);
  } catch (error) {
    console.error("Error exporting report:", error);
    res.status(500).json({ success: false, error: "Gagal ekspor laporan" });
  }
});

