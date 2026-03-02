import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    ShoppingBag,
    CreditCard,
    Users,
    LogOut,
    X,
    Home,
    MessageSquare
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';

const AdminSidebar = ({ onClose }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const isActive = (path) => location.pathname === path;

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const navItems = [
        { icon: Home, label: 'Home', path: '/' },
        { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
        { icon: ShoppingBag, label: 'Products', path: '/admin/products' },
        { icon: CreditCard, label: 'Orders', path: '/admin/orders' },
        { icon: Users, label: 'Customers', path: '/admin/customers' },
        { icon: MessageSquare, label: 'Reviews', path: '/admin/reviews' },
    ];

    return (
        <div className="w-full h-full flex flex-col bg-white dark:bg-gray-800 border-r border-[#f4dbcf] dark:border-gray-700 transition-colors duration-300">
            {/* Logo & Close Button */}
            <div className="p-6 flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <span className="text-xl font-bold tracking-wide text-[#c2854d] dark:text-[#d19b71]">Eon Admin</span>
                </div>
                <button onClick={onClose} className="lg:hidden p-1 hover:bg-[#f4dbcf] dark:hover:bg-gray-700 rounded-lg text-[#c2854d] dark:text-[#d19b71]">
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Main Navigation */}
            <nav className="flex-1 px-4 space-y-2">
                {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive(item.path)
                            ? 'bg-[#c2854d] text-white shadow-lg shadow-[#c2854d]/20'
                            : 'text-gray-500 dark:text-gray-400 hover:bg-[#f4dbcf] dark:hover:bg-gray-700 hover:text-[#c2854d] dark:hover:text-[#d19b71]'
                            }`}
                    >
                        <item.icon className={`w-5 h-5 ${isActive(item.path) ? 'text-white' : 'group-hover:text-[#c2854d] dark:group-hover:text-[#d19b71]'}`} />
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>

            {/* Bottom Navigation */}
            <div className="px-4 pb-6 space-y-2">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-all duration-200 mt-4"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Log out</span>
                </button>
            </div>
        </div>
    );
};

export default AdminSidebar;
