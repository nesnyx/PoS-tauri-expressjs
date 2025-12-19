import express from "express"
import { user } from "./user.js"
import { products } from "./products.js"
import { transactions } from "./transactions.js"
import { reports } from "./reports.js"

export const router = express()

router.use("/user", user)
router.use("/products", products)
router.use("/transactions", transactions)
router.use("/reports", reports)