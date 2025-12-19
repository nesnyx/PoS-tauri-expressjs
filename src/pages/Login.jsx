import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, Loader } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { loginHandler } from '../api';
export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        await new Promise(resolve => setTimeout(resolve, 1000)); // opsional: delay UI

        try {
            const login = await loginHandler(email, password);
            console.log(login);

            if (login.success === true) {
                localStorage.setItem("token", login.token);
                navigate("/");
            } else {
                alert(login.error || "Invalid credentials!");
            }
        } catch (err) {
            // Ini seharusnya tidak terjadi karena loginHandler sudah menangani error,
            // tapi tetap aman
            alert("Unexpected error occurred");
            console.error(err);
        } finally {
            setIsLoading(false); // ✅ pastikan ini selalu dijalankan
        }
    };
    return (
        <div className="w-screen h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 flex items-center justify-center overflow-hidden relative">
            {/* Background decorative elements */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>

            <div className="relative z-10 w-full max-w-md px-6">
                {/* Header */}
                <div className="text-center mb-8">

                    <h1 className="text-4xl font-bold text-white mb-2">Point of Sale</h1>

                </div>

                {/* Login Card */}
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-2xl">
                    <h2 className="text-2xl font-bold text-white mb-6">Masuk ke Akun</h2>

                    <div className="space-y-5">
                        {/* Email Input */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-blue-100 mb-2">
                                Email
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-3.5 w-5 h-5 text-blue-200 pointer-events-none" />
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@pointsale.com"
                                    className="w-full pl-10 pr-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-blue-100 mb-2">
                                Kata Sandi
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3.5 w-5 h-5 text-blue-200 pointer-events-none" />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-10 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3.5 text-blue-200 hover:text-blue-100 transition"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>




                        {/* Login Button */}
                        <button
                            onClick={handleLogin}
                            disabled={isLoading || !email || !password}
                            className="w-full py-2.5 bg-gradient-to-r from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 disabled:from-blue-400/50 disabled:to-blue-600/50 text-white font-semibold rounded-lg transition transform hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader className="w-4 h-4 animate-spin" />
                                    Sedang Memproses...
                                </>
                            ) : (
                                <>
                                    <Lock className="w-4 h-4" />
                                    Masuk
                                </>
                            )}
                        </button>
                    </div>




                </div>

                {/* Footer */}
                <p className="text-center text-blue-200 text-sm mt-6">
                    © 2024 PointSale. Semua hak dilindungi.
                </p>
            </div>
        </div>
    );
}