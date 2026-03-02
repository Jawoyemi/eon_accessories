import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Package, Search, ShoppingBag, Truck, Calendar, ArrowLeft } from 'lucide-react';
import AccountLayout from '../components/layout/AccountLayout';
import { fetchOrders } from '../redux/slices/orderSlice';
import OrderCard from '../components/orders/OrderCard';
import { motion, AnimatePresence } from 'framer-motion';

const OrdersPage = () => {
    const dispatch = useDispatch();
    const orders = useSelector(state => state.orders?.orders || []);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => {
        dispatch(fetchOrders());
    }, [dispatch]);

    // Stats
    const totalOrders = orders.length;
    const activeOrders = orders.filter(o => ['pending', 'paid', 'shipped'].includes(o.status)).length;
    const totalSpent = orders.reduce((sum, order) => sum + (order.status !== 'cancelled' ? order.total : 0), 0);

    // Filtering
    const filteredOrders = orders.filter(order => {
        const matchesSearch = order.id.toString().includes(searchTerm) ||
            order.order_items?.some(item => item.product?.name.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesStatus = filterStatus === 'all' ||
            (filterStatus === 'active' && ['pending', 'paid', 'shipped'].includes(order.status)) ||
            (filterStatus === 'completed' && order.status === 'delivered') ||
            (filterStatus === 'cancelled' && order.status === 'cancelled');

        return matchesSearch && matchesStatus;
    });

    const stats = [
        { label: 'Total Investment', value: `₦${totalSpent.toLocaleString()}`, icon: ShoppingBag, color: 'bg-wine-900 text-white shadow-wine-lg' },
        { label: 'Orders Placed', value: totalOrders, icon: Package, color: 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-100 dark:border-gray-700' },
        { label: 'In Delivery', value: activeOrders, icon: Truck, color: 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-100 dark:border-gray-700' },
    ];

    return (
        <AccountLayout>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-10"
            >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white font-playfair">Order History</h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage and track your recent purchases</p>
                    </div>
                    <Link
                        to="/shop"
                        className="inline-flex items-center gap-2 text-sm font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 transition-all group lg:bg-white lg:dark:bg-gray-800 lg:px-4 lg:py-2 lg:rounded-xl lg:shadow-sm lg:border lg:border-gray-100 lg:dark:border-gray-700"
                    >
                        <span>Continue Shopping</span>
                        <ArrowLeft className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                    {stats.map((stat, idx) => {
                        const Icon = stat.icon;
                        return (
                            <div key={idx} className={`${stat.color} p-4 md:p-6 rounded-3xl shadow-sm flex flex-col md:block gap-3 ${idx === 0 ? 'col-span-2 md:col-span-1' : ''}`}>
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${idx === 0 ? 'bg-white/20' : 'bg-gray-50 dark:bg-gray-700'}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div className="mt-1">
                                    <p className={`text-[10px] font-bold uppercase tracking-widest ${idx === 0 ? 'text-white/70' : 'text-gray-400'}`}>{stat.label}</p>
                                    <p className="text-xl md:text-2xl font-bold font-playfair">{stat.value}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Filters & Search */}
                <div className="flex flex-col lg:flex-row justify-between items-center gap-6 bg-white dark:bg-gray-800 p-3 rounded-2xl shadow-sm border border-gray-50 dark:border-gray-700">
                    <div className="flex items-center gap-1 p-1 bg-gray-50 dark:bg-gray-900/50 rounded-xl w-full lg:w-auto overflow-x-auto scrollbar-hide">
                        {['all', 'active', 'completed', 'cancelled'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all ${filterStatus === status
                                    ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full lg:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Find an order or item..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-900/50 border border-transparent focus:bg-white dark:focus:bg-gray-900 focus:border-orange-400/30 rounded-xl outline-none transition-all text-sm"
                        />
                    </div>
                </div>

                {/* Orders List */}
                <div className="space-y-6">
                    <AnimatePresence mode="popLayout">
                        {filteredOrders.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700"
                            >
                                <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Package className="w-8 h-8 text-gray-300" />
                                </div>
                                <h3 className="text-xl font-bold font-playfair text-gray-900 dark:text-white mb-2">No results found</h3>
                                <p className="text-gray-500 text-sm">Try adjusting your filters or search term to find what you're looking for.</p>
                            </motion.div>
                        ) : (
                            filteredOrders.map((order, idx) => (
                                <motion.div
                                    key={order.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                >
                                    <OrderCard order={order} />
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </AccountLayout>
    );
};

export default OrdersPage;
