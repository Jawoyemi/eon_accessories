import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../styles/admin.css';

const AdminLayout = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path) => {
        return location.pathname === path ? 'active' : '';
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <h2 className="text-xl font-bold text-wine">Eon Admin</h2>
                </div>
                <nav className="admin-sidebar-nav">
                    <Link to="/admin" className={`admin-nav-item ${isActive('/admin')}`}>
                        <span className="admin-nav-icon">📊</span>
                        Dashboard
                    </Link>
                    <Link to="/admin/products" className={`admin-nav-item ${isActive('/admin/products')}`}>
                        <span className="admin-nav-icon">🛍️</span>
                        Products
                    </Link>
                    <Link to="/admin/orders" className={`admin-nav-item ${isActive('/admin/orders')}`}>
                        <span className="admin-nav-icon">📦</span>
                        Orders
                    </Link>
                </nav>
                <div className="p-4 border-t border-gray-200">
                    <Link to="/" className="admin-nav-item w-full text-left text-wine hover:bg-wine-50">
                        <span className="admin-nav-icon">🏠</span>
                        Home
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="admin-main">
                {children}
            </main>
        </div>
    );
};

export default AdminLayout;
