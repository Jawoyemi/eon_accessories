import React from 'react';
import { X, Mail, Phone, Calendar, ShoppingBag, CreditCard, ShieldAlert, ShieldCheck, User as UserIcon, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CustomerDetailsPanel = ({ customer, onClose, onToggleBlock, togglingId }) => {
    if (!customer) return null;

    const isToggling = togglingId === customer.id;

    return (
        <div className="w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 h-full overflow-y-auto fixed right-0 top-0 pt-4 pb-20 shadow-2xl z-50 transition-colors duration-300">
            <div className="px-6 mb-6">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Customer Profile</h2>
                    <button 
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                        }}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </button>
                </div>

                {/* Profile Header */}
                <div className="text-center mb-10">
                    <div className={`w-24 h-24 rounded-[2rem] mx-auto mb-4 flex items-center justify-center shadow-lg transition-all duration-500 ${
                        customer.is_active 
                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 ring-4 ring-blue-50 dark:ring-blue-900/10' 
                        : 'bg-red-50 text-red-600 dark:bg-red-900/30 ring-4 ring-red-50 dark:ring-red-900/10'
                    }`}>
                        <UserIcon size={40} />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white leading-tight">
                        {customer.first_name} {customer.last_name}
                    </h3>
                    <p className="text-sm text-gray-400 font-medium mt-1">ID: #{customer.id}</p>
                </div>

                {/* Contact Info */}
                <div className="space-y-4 mb-10">
                    <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-900/40 rounded-2xl border border-gray-100 dark:border-gray-700/50">
                        <div className="w-10 h-10 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center shadow-sm">
                            <Mail size={18} className="text-gray-400" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email Address</p>
                            <p className="text-sm font-bold text-gray-700 dark:text-gray-300 truncate">{customer.email}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-900/40 rounded-2xl border border-gray-100 dark:border-gray-700/50">
                        <div className="w-10 h-10 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center shadow-sm">
                            <Calendar size={18} className="text-gray-400" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Member Since</p>
                            <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
                                {new Date(customer.created_at).toLocaleDateString('en-GB', { 
                                    day: 'numeric', month: 'long', year: 'numeric' 
                                })}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Performance Stats */}
                <div className="grid grid-cols-2 gap-4 mb-10">
                    <div className="p-5 bg-wine-50/30 dark:bg-wine-900/10 rounded-3xl border border-wine-100 dark:border-wine-900/20 text-center">
                        <ShoppingBag size={20} className="text-wine-600 mx-auto mb-2" />
                        <p className="text-2xl font-black text-wine-700 dark:text-wine-400">{customer.order_count}</p>
                        <p className="text-[9px] font-bold text-wine-500 uppercase tracking-widest">Total Orders</p>
                    </div>
                    <div className="p-5 bg-green-50/30 dark:bg-green-900/10 rounded-3xl border border-green-100 dark:border-green-900/20 text-center">
                        <CreditCard size={20} className="text-green-600 mx-auto mb-2" />
                        <p className="text-2xl font-black text-green-700 dark:text-green-400">₦{customer.total_spent?.toLocaleString()}</p>
                        <p className="text-[9px] font-bold text-green-500 uppercase tracking-widest">Total Revenue</p>
                    </div>
                </div>

                {/* Status & Access Control */}
                <div className="p-6 bg-gray-50 dark:bg-gray-900/40 rounded-3xl border border-gray-100 dark:border-gray-700/50">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Account Status</p>
                            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                                customer.is_active 
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' 
                                : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'
                            }`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${customer.is_active ? 'bg-green-600' : 'bg-red-600'}`} />
                                {customer.is_active ? 'Authorized' : 'Restricted'}
                            </div>
                        </div>
                        <div className={`p-3 rounded-2xl ${customer.is_active ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                            {customer.is_active ? <ShieldCheck size={24} /> : <ShieldAlert size={24} />}
                        </div>
                    </div>

                    <button 
                        onClick={() => onToggleBlock(customer.id)}
                        disabled={isToggling}
                        className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all duration-300 shadow-lg ${
                            customer.is_active 
                            ? 'bg-red-600 text-white hover:bg-red-700 shadow-red-200 dark:shadow-none' 
                            : 'bg-green-600 text-white hover:bg-green-700 shadow-green-200 dark:shadow-none'
                        } disabled:opacity-50 active:scale-95`}
                    >
                        <span className="flex items-center justify-center gap-3">
                            {isToggling ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    UPDATING...
                                </>
                            ) : (
                                <>
                                    {customer.is_active ? <ShieldAlert size={20} /> : <ShieldCheck size={20} />}
                                    {customer.is_active ? 'Restrict Access' : 'Authorize Access'}
                                </>
                            )}
                        </span>
                    </button>
                    <p className="text-[10px] text-gray-400 text-center mt-4 font-medium italic">
                        {customer.is_active 
                            ? "Restricting will prevent the user from placing new orders." 
                            : "Authorizing will restore the user's ability to shop."}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CustomerDetailsPanel;
