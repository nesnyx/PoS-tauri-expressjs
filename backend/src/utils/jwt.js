// utils/jwt.js
import jwt from "jsonwebtoken";

export const SECRET = "supersecret";

export function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function verifyToken(token) {
  return jwt.verify(token, SECRET);
}
