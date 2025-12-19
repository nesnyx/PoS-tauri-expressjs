import React from 'react';
import { Home, ShoppingCart, Package, TrendingUp, User, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/' },
    { id: 'transaction', label: 'Transaksi', icon: ShoppingCart, path: '/transaction' },
    { id: 'products', label: 'Produk', icon: Package, path: '/products' },
    { id: 'reports', label: 'Laporan', icon: TrendingUp, path: '/reports' },

];

const Sidebar = ({ sidebarOpen, onToggle, activeMenu, onMenuClick, onLogout }) => {
    return (
        <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-blue-700 to-blue-900 text-white transition-all duration-300 flex flex-col overflow-hidden`}>
            {/* Logo */}
            <div className="p-6 flex items-center gap-3 border-b border-blue-600">
                <div className="w-10 h-10 bg-blue-400 rounded-lg flex items-center justify-center font-bold text-lg flex-shrink-0">
                    📦
                </div>
                {sidebarOpen && <span className="font-bold text-lg">PointSale</span>}
            </div>

            {/* Menu */}
            <nav className="flex-1 p-4 space-y-2">
                {menuItems.map((item) => (
                    <Link
                        to={item.path}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeMenu === item.id ? 'bg-blue-500 text-white' : 'text-blue-100 hover:bg-blue-600'
                            }`}
                    >
                        <item.icon className="w-5 h-5 flex-shrink-0" />
                        {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
                    </Link>
                ))}
            </nav>

            {/* Profile & Logout */}
            <div className="p-4 border-t border-blue-600 space-y-2">
                <Link
                    to="/profile"
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeMenu === 'profile' ? 'bg-blue-500 text-white' : 'text-blue-100 hover:bg-blue-600'
                        }`}
                >
                    <User className="w-5 h-5 flex-shrink-0" />
                    {sidebarOpen && <span className="text-sm">Profil</span>}
                </Link>
                <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-blue-100 hover:bg-red-600 rounded-lg transition"
                >
                    <LogOut className="w-5 h-5" />
                    {sidebarOpen && <span className="text-sm">Logout</span>}
                </button>
            </div>
        </div>
    );
};

export default Sidebar;