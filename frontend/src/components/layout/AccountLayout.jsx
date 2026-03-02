import { Link, useLocation } from 'react-router-dom';
import { User, Package, LogOut } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { motion } from 'framer-motion';

const AccountLayout = ({ children }) => {
    const location = useLocation();
    const dispatch = useDispatch();

    const isActive = (path) => location.pathname === path;

    const menuItems = [
        { path: '/profile', label: 'My Profile', icon: User },
        { path: '/orders', label: 'Orders', icon: Package },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 md:pt-32 pb-12 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Desktop Layout */}
                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Sidebar / Top Nav Wrapper */}
                    <div className="w-full lg:w-64 flex-shrink-0">
                        {/* Mobile: Horizontal Pill Menu */}
                        <div className="lg:hidden mb-8 overflow-x-auto scrollbar-hide -mx-4 px-4">
                            <div className="flex items-center gap-2 min-w-max pb-2">
                                {menuItems.map((item) => {
                                    const Icon = item.icon;
                                    const active = isActive(item.path);
                                    return (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${active
                                                ? 'bg-wine-900 text-white shadow-lg shadow-wine-900/20'
                                                : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-700'
                                                }`}
                                        >
                                            <Icon className="w-3.5 h-3.5" />
                                            {item.label}
                                        </Link>
                                    );
                                })}
                                <button
                                    onClick={() => dispatch(logout())}
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest bg-white dark:bg-gray-800 text-red-500 border border-gray-100 dark:border-gray-700"
                                >
                                    <LogOut className="w-3.5 h-3.5" />
                                    Logout
                                </button>
                            </div>
                        </div>

                        {/* Desktop: Steady Sidebar */}
                        <div className="hidden lg:block bg-white dark:bg-gray-800 rounded-3xl shadow-sm p-6 sticky top-32 border border-gray-100 dark:border-gray-700">
                            <div className="space-y-2">
                                {menuItems.map((item) => {
                                    const Icon = item.icon;
                                    const active = isActive(item.path);
                                    return (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${active
                                                ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 shadow-sm'
                                                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                                                }`}
                                        >
                                            <Icon className="w-5 h-5" />
                                            {item.label}
                                        </Link>
                                    );
                                })}

                                <div className="pt-4 mt-4 border-t border-gray-50 dark:border-gray-700">
                                    <button
                                        onClick={() => dispatch(logout())}
                                        className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all"
                                    >
                                        <LogOut className="w-5 h-5" />
                                        Sign Out
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AccountLayout;
