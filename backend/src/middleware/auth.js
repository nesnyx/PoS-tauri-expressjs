import { SECRET, verifyToken } from "../utils/jwt.js";
import jwt from "jsonwebtoken";

export const authenticationToken = async (req, res, next) => {
    const authHeader = req.headers['authorization']; // Perhatikan huruf 'a' kecil

    // Cek apakah header authorization ada
    if (!authHeader) {
        return res.status(401).json({ message: 'Akses ditolak. Header Authorization tidak ditemukan.' });
    }

    // Cek apakah formatnya Bearer
    if (authHeader.split(" ")[0] !== "Bearer") {
        return res.status(401).json({ message: 'Akses ditolak. Token tidak diawali dengan Bearer' });
    }

    const token = authHeader.split(' ')[1]; // Ambil token setelah "Bearer"

    if (!token) {
        return res.status(401).json({ message: 'Akses ditolak. Token tidak diberikan.' });
    }

    jwt.verify(token, SECRET, (err, user) => {
        if (err) {
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({ message: 'Token telah kedaluwarsa.' });
            }
            return res.status(403).json({ message: 'Token tidak valid.' });
        }
        req.user = user;
        next();
    });
};