import express from "express";
import { getDB } from "../db/db.js";
export const products = express.Router()

const db = await getDB();
products.get("/", async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    try {
        const data = await db.all(
            "SELECT * FROM products LIMIT ? OFFSET ?",
            [limit, offset]
        );
        return res.status(200).json({
            success: true,
            data: data
        })
    } catch (error) {
        return res.status(500).json({ success: false, error: "Internal error" });
    }
})

products.post("/", async (req, res) => {
    const { name, code, price, stock = 0, category, description, cost_price } = req.body;
    if (!name || price == null) {
        return res.status(400).json({ success: false, error: "Nama dan harga wajib diisi" });
    }
    try {
        const result = await db.run(
            `INSERT INTO products (name, code, description, price, cost_price, stock, category)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [name, code, description, price, cost_price, stock, category]
        );
        res.status(201).json({ success: true, id: result.lastID });
    } catch (error) {
        if (error.message.includes("UNIQUE constraint failed")) {
            return res.status(400).json({ success: false, error: "Kode produk sudah ada" });
        }
        res.status(500).json({ success: false, error: "Gagal simpan produk" });
    }
});


products.put("/:id", async (req, res) => {
    const { id } = req.params;
    const { name, code, price, stock, category, description, cost_price } = req.body;
    try {
        const result = await db.run(
            `UPDATE products 
        SET name = ?, code = ?, description = ?, price = ?, cost_price = ?, stock = ?, category = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?`,
            [name, code, description, price, cost_price, stock, category, id]
        );

        if (result.changes === 0) {
            return res.status(404).json({ success: false, error: "Produk tidak ditemukan" });
        }
        res.json({ success: true });
    } catch (error) {
        if (error.message.includes("UNIQUE constraint failed")) {
            return res.status(400).json({ success: false, error: "Kode produk sudah ada" });
        }
        res.status(500).json({ success: false, error: "Gagal update produk" });
    }
});

products.delete("/:id", async (req, res) => {
    try {
        const result = await db.run("DELETE FROM products WHERE id = ?", [req.params.id]);
        if (result.changes === 0) {
            return res.status(404).json({ success: false, error: "Produk tidak ditemukan" });
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: "Gagal hapus produk" });
    }
});