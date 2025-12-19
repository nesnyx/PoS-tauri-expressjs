import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { useLocation } from 'react-router-dom';
const Layout = ({ children }) => {
    const location = useLocation();

    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeMenu, setActiveMenu] = useState('');
    useEffect(() => {
        const path = location.pathname.split('/')[1] || 'dashboard';
        setActiveMenu(path);
    }, [location.pathname]);
    const handleLogout = () => {
        localStorage.removeItem("token");
        window.location.href = "/login";
    };

    const handleMenuClick = (menuId) => {
        setActiveMenu(menuId);
        // Navigasi bisa ditangani oleh React Router nanti, tapi untuk sekarang cukup update UI
    };

    return (
        <div className="w-screen h-screen bg-gray-50 flex overflow-hidden">
            <Sidebar
                sidebarOpen={sidebarOpen}
                activeMenu={activeMenu}
                onMenuClick={handleMenuClick}
                onLogout={handleLogout}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
                <TopBar sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
                <main className="flex-1 overflow-auto p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;