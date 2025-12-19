import express from "express";
import { getDB } from "../db/db.js";
import { signToken } from "../utils/jwt.js";
import { authenticationToken } from "../middleware/auth.js";

export const user = express.Router()

const db = await getDB();

user.post("/register", async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
        return res.status(400).json({ error: "name & email & password needed" });
    try {
        const result = await db.run(
            `INSERT INTO users (username, email,password) VALUES (?, ?, ?)`,
            [name, email, password]
        );
        const created = await db.get("SELECT username,email,password FROM users WHERE id = ?", result.lastID);
        res.status(201).json(created);
    } catch (err) {
        if (err.message.includes("UNIQUE")) {
            return res.status(409).json({ error: "Email already exists" });
        }
        console.error(err);
        res.status(500).json({ error: "Internal error" });
    }
});

user.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        if (!email || !password)
            return res.status(400).json({ error: "email & password required" });
        const user = await db.get(
            "SELECT id, username, email, password FROM users WHERE email = ?",
            [email]
        );
        // Cek user dulu
        if (!user) {
            return res.status(401).json({ success: false, error: "Invalid email or password" });
        }

        // Baru cek password
        if (user.password !== password) {
            return res.status(401).json({ success: false, error: "Invalid email or password" });
        }
        const token = signToken({
            id: user.id,
            email: user.email,
            username: user.username
        });
        return res.status(200).json({
            "success": true,
            "token": token
        })
    } catch (error) {
        res.status(500).json({ error: "Internal error" });
    }
})


user.get("/me", authenticationToken, async (req, res) => {
    try {
        return res.status(200).json({
            data: req.user
        })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ error: "Internal error" });
    }
})