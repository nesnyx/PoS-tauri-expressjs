import axios from 'axios';


const BASE_URL = "http://localhost:3921/api/v1"
const axiosInstance = axios.create({
    baseURL: BASE_URL, // sesuaikan
    timeout: 30000, // 10 detik
    headers: {
        'Content-Type': 'application/json',
    },
});


export const loginHandler = async (email, password) => {
    try {
        const req = await axiosInstance.post("/user/login", { email, password });
        return req.data; // selalu berisi { success: ..., token? / error? }
    } catch (err) {
        // Tangani error jaringan atau 5xx/4xx
        if (err.response) {
            // Server merespons dengan error
            return err.response.data; // pastikan formatnya { success: false, ... }
        } else {
            // Error jaringan atau lainnya
            return { success: false, error: "Network or server error" };
        }
    }
};

export const getMe = async (token) => {
    const req = await axios.get(BASE_URL + "/user/me", {
        headers: {
            "Authorization": "Bearer " + token
        }
    })
    return await req.data.data
}


export const getAllProducts = async () => {
    const req = await axiosInstance.get("/products")
    return await req.data.data
}

export const deleteProducts = async (id) => {
    return await axiosInstance.delete("/products/" + id)
}

export const updateProducts = async (id, name, code, price, stock, category, description, cost_price) => {
    return await axiosInstance.put("/products/" + id, {
        name, code, price, stock, category, description, cost_price
    })
}

export const createProducts = async (name, code, price, stock, category, description, cost_price) => {
    return await axiosInstance.post("/products", {
        name, code, price, stock, category, description, cost_price
    })
}

export const createTransactions = async (cart, paymentMethod, paymentAmount) => {
    return await axiosInstance.post("/transactions", {
        items: cart,
        payment_method: paymentMethod, payment_amount: paymentAmount
    })
}


export const getTransactionDetail = async (transactionId) => {
    return await axiosInstance.get("/transactions/" + transactionId)
}

export const reportsSummary = async () => {
    return await axiosInstance.get("/reports/summary")
}


export const reportsExport = async () => {
    return await axiosInstance.get("/reports/export")
}