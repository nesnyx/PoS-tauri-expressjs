import { Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
export default function ProtectedRoute({ children }) {
    const auth = localStorage.getItem("token");

    if (!auth) {
        return <Navigate to="/login" replace />;
    }
    return <Layout>{children}</Layout>;

}
