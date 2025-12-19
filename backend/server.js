import express from "express";
import cors from 'cors';
import { initDB } from "./src/db/init.js";
import { router } from "./src/routes/index.js";
const PORT = 3921;
const HOST = '0.0.0.0';
export const app = express();
app.use(cors({
    origin: "*"
}));

app.use(express.json());
app.get("/api/hello", (req, res) => {
    res.json({ message: "Hello from embedded Express!" });
});

app.use("/api/v1", router)


initDB().then(() => {
    app.listen(PORT, HOST, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
})

