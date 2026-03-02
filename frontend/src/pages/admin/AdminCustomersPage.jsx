import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { adminAPI } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import CustomerDetailsPanel from '../../components/admin/CustomerDetailsPanel';
import { Search, Mail, User as UserIcon, ShoppingBag, CreditCard, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

// Simple local debounce implementation to avoid extra dependencies
const debounce = (func, wait) => {
    let timeout;
    const debounced = (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
    debounced.cancel = () => clearTimeout(timeout);
    return debounced;
};

const AdminCustomersPage = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [togglingId, setTogglingId] = useState(null);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const fetchCustomers = useCallback(async (search = "") => {
        try {
            const res = await adminAPI.getAllUsers({ search });
            setCustomers(res.data);
        } catch (err) {
            console.error('Fetch customers error:', err);
            toast.error("Failed to load customers");
        } finally {
            setLoading(false);
            setIsSearching(false);
        }
    }, []);

    const debouncedSearch = useMemo(
        () => debounce((term) => fetchCustomers(term), 500),
        [fetchCustomers]
    );

    useEffect(() => {
        fetchCustomers();
        return () => debouncedSearch.cancel();
    }, [debouncedSearch]);

    const handleSearchChange = (e) => {
        const term = e.target.value;
        setSearchTerm(term);
        setIsSearching(true);
        debouncedSearch(term);
    };

    const handleToggleBlock = async (userId) => {
        try {
            setTogglingId(userId);
            const res = await adminAPI.toggleUserBlock(userId);
            const newStatus = res.data.is_active;
            
            // Update local state
            setCustomers(prev => prev.map(c => 
                c.id === userId ? { ...c, is_active: newStatus } : c
            ));

            // Update selected customer if it's the one being toggled
            if (selectedCustomer && selectedCustomer.id === userId) {
                setSelectedCustomer(prev => ({ ...prev, is_active: newStatus }));
            }
            
            toast.success(res.data.message);
        } catch (err) {
            console.error('Toggle block error:', err);
            toast.error(err.response?.data?.detail || "Failed to update status");
        } finally {
            setTogglingId(null);
        }
    };

    return (
        <AdminLayout>
            <div className="flex flex-col h-full relative">
                <div className={`flex justify-between items-center mb-10 transition-all duration-300 ${selectedCustomer ? 'mr-96' : ''}`}>
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 dark:text-white transition-colors duration-300 tracking-tight">
                            Customer Registry
                        </h1>
                        <p className="text-sm text-gray-400 font-medium mt-1">
                            Click a customer to manage access and view details
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Search className={`w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isSearching ? 'text-wine-500' : 'text-gray-400'}`} />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={handleSearchChange}
                                placeholder="Search by name or email..."
                                className="pl-12 pr-12 py-3.5 rounded-2xl border-0 bg-white dark:bg-gray-800 text-gray-900 dark:text-white ring-1 ring-gray-200 dark:ring-gray-700 focus:ring-2 focus:ring-wine-500 w-80 shadow-sm transition-all duration-300"
                            />
                            {isSearching && (
                                <Loader2 className="w-5 h-5 text-wine-600 absolute right-4 top-1/2 -translate-y-1/2 animate-spin" />
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex gap-6 relative">
                    <div className={`flex-1 bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700/50 overflow-hidden transition-all duration-500 ${selectedCustomer ? 'mr-96' : ''}`}>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-50/30 dark:bg-gray-900/40 border-b border-gray-100 dark:border-gray-700">
                                        <th className="text-left py-6 px-8 text-[11px] font-bold text-gray-400 uppercase tracking-[0.25em]">Customer</th>
                                        <th className="text-left py-6 px-8 text-[11px] font-bold text-gray-400 uppercase tracking-[0.25em]">Stats</th>
                                        <th className="text-center py-6 px-8 text-[11px] font-bold text-gray-400 uppercase tracking-[0.25em]">Access</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-700/30">
                                    {loading && customers.length === 0 ? (
                                        <tr>
                                            <td colSpan="3" className="py-32 text-center">
                                                <div className="flex flex-col items-center gap-4">
                                                    <Loader2 className="w-12 h-12 text-wine-600 animate-spin" />
                                                    <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">Loading Records</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : customers.length === 0 ? (
                                        <tr>
                                            <td colSpan="3" className="py-32 text-center">
                                                <p className="text-gray-500 dark:text-gray-400 font-bold">No results for "{searchTerm}"</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        customers.map((customer) => (
                                            <motion.tr 
                                                key={customer.id} 
                                                onClick={() => setSelectedCustomer(customer)}
                                                className={`cursor-pointer transition-all group ${
                                                    selectedCustomer?.id === customer.id 
                                                    ? 'bg-wine-50/50 dark:bg-wine-900/10' 
                                                    : 'hover:bg-gray-50/50 dark:hover:bg-gray-700/20'
                                                }`}
                                            >
                                                <td className="py-6 px-8">
                                                    <div className="flex items-center gap-5">
                                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                                                            customer.is_active 
                                                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30' 
                                                            : 'bg-red-50 text-red-600 dark:bg-red-900/30'
                                                        }`}>
                                                            <UserIcon size={22} />
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 dark:text-white leading-tight">
                                                                {customer.first_name} {customer.last_name}
                                                            </p>
                                                            <p className="text-xs text-gray-400 font-medium mt-0.5">{customer.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-6 px-8">
                                                    <div className="flex items-center gap-6">
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-bold text-wine-600 dark:text-wine-400">{customer.order_count}</span>
                                                            <span className="text-[9px] uppercase tracking-widest text-gray-400 font-bold">Orders</span>
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-bold text-green-600 dark:text-green-400">₦{customer.total_spent?.toLocaleString()}</span>
                                                            <span className="text-[9px] uppercase tracking-widest text-gray-400 font-bold">LTV</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-6 px-8 text-center text-sm">
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tighter ${
                                                        customer.is_active 
                                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                    }`}>
                                                        <div className={`w-1.5 h-1.5 rounded-full ${customer.is_active ? 'bg-green-600' : 'bg-red-600'}`} />
                                                        {customer.is_active ? 'Authorized' : 'Restricted'}
                                                    </span>
                                                </td>
                                            </motion.tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Side Panel */}
                    <AnimatePresence>
                        {selectedCustomer && (
                            <motion.div
                                initial={{ x: 384, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: 384, opacity: 0 }}
                                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                className="fixed right-0 top-0 h-full z-50"
                            >
                                <CustomerDetailsPanel 
                                    customer={selectedCustomer}
                                    onClose={() => setSelectedCustomer(null)}
                                    onToggleBlock={handleToggleBlock}
                                    togglingId={togglingId}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminCustomersPage;



