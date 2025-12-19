// db/db.js
import * as sqlite from "sqlite";
import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, "..", "data.sqlite");

let dbPromise = null;

export async function getDB() {
  if (!dbPromise) {
    dbPromise = sqlite.open({
      filename: DB_PATH,
      driver: sqlite3.Database
    });
  }
  return dbPromise;
}
