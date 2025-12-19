// routes/transactionRoutes.js
import express from "express";
import { getDB } from "../db/db.js";

export const transactions = express.Router();

const db = await getDB();
// GET /api/transactions — daftar transaksi
transactions.get("/", async (req, res) => {
  try {
    const data = await db.all(`
      SELECT 
        t.id,
        t.transaction_number,
        t.total_amount,
        t.total_items,
        t.payment_method,
        t.status,
        t.created_at
        
      FROM transactions t 
      ORDER BY t.created_at DESC
    `);
    res.json({ success: true, data });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).json({ success: false, error: "Gagal mengambil data transaksi" });
  }
});

// GET /api/transactions/:id — detail transaksi
transactions.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    
    const transaction = await db.get(`
      SELECT 
        t.*
      FROM transactions t
      WHERE t.id = ?
    `, [id]);

    if (!transaction) {
      return res.status(404).json({ success: false, error: "Transaksi tidak ditemukan" });
    }
    const items = await db.all(`
      SELECT 
        product_name,
        product_code,
        quantity,
        unit_price,
        total_price
      FROM transaction_items
      WHERE transaction_id = ?
      ORDER BY id
    `, [id]);

    res.json({ success: true, data: { ...transaction, items } });
  } catch (error) {
    console.error("Error fetching transaction detail:", error);
    res.status(500).json({ success: false, error: "Gagal mengambil detail transaksi" });
  }
});

// POST /api/transactions — buat transaksi baru
transactions.post("/", async (req, res) => {
  const { items, payment_method, payment_amount } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, error: "Keranjang kosong" });
  }
  if (!['cash', 'qris', 'transfer'].includes(payment_method)) {
    return res.status(400).json({ success: false, error: "Metode pembayaran tidak valid" });
  }
  if (typeof payment_amount !== 'number' || payment_amount < 0) {
    return res.status(400).json({ success: false, error: "Jumlah pembayaran tidak valid" });
  }

  // Validasi item
  for (const item of items) {
    if (
      !item.product_id ||
      !item.product_name ||
      typeof item.quantity !== 'number' ||
      item.quantity <= 0 ||
      typeof item.unit_price !== 'number' ||
      item.unit_price <= 0 ||
      typeof item.total_price !== 'number' ||
      item.total_price !== item.quantity * item.unit_price
    ) {
      return res.status(400).json({ success: false, error: "Data item tidak valid" });
    }
  }

  const total_amount = items.reduce((sum, item) => sum + item.total_price, 0);
  const total_items = items.reduce((sum, item) => sum + item.quantity, 0);
  const change_amount = payment_amount - total_amount;

  if (payment_method === 'cash' && change_amount < 0) {
    return res.status(400).json({ success: false, error: "Pembayaran tunai tidak cukup" });
  }

  // Generate nomor transaksi unik: TRX-YYYYMMDD-XXXXX
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0].replace(/-/g, ''); // YYYYMMDD
  const randomPart = Math.floor(10000 + Math.random() * 90000); // 5 digit
  const transaction_number = `TRX-${dateStr}-${randomPart}`;
  try {
    await db.run("BEGIN IMMEDIATE TRANSACTION");

    // Simpan header transaksi
    const headerResult = await db.run(
      `INSERT INTO transactions (
        transaction_number, total_amount, total_items,
        payment_method, payment_amount, change_amount, status
      ) VALUES (?, ?, ?, ?, ?, ?, 'completed')`,
      [transaction_number, total_amount, total_items, payment_method, payment_amount, change_amount]
    );

    const transaction_id = headerResult.lastID;

    // Simpan item transaksi
    // N + 1 Problem
    for (const item of items) {
      await db.run(
        `INSERT INTO transaction_items (
          transaction_id, product_id, product_name, product_code,
          quantity, unit_price, total_price
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          transaction_id,
          item.product_id,
          item.product_name,
          item.product_code || null,
          item.quantity,
          item.unit_price,
          item.total_price
        ]
      );
    }

    await db.run("COMMIT");

    res.status(201).json({
      success: true,
      transaction_number,
      message: "Transaksi berhasil disimpan"
    });
  } catch (error) {
    if (db) await db.run("ROLLBACK");
    console.error("Error creating transaction:", error);

    if (error.message?.includes("UNIQUE constraint failed: transactions.transaction_number")) {
      // Jika conflict nomor transaksi, coba lagi (jarang terjadi)
      return res.status(500).json({ success: false, error: "Gagal generate nomor transaksi, coba lagi" });
    }

    res.status(500).json({ success: false, error: "Gagal menyimpan transaksi" });
  }
});