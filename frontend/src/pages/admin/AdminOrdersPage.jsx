import React, { useState } from 'react';
import { adminAPI } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import OrdersSection from './OrdersSection';
import OrderDetailsPanel from '../../components/admin/OrderDetailsPanel';
import { Search, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

const AdminOrdersPage = () => {
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const handleDeleteOrder = async () => {
        if (!confirmDelete) return;
        try {
            setDeleting(true);
            await adminAPI.deleteOrder(confirmDelete.id);
            toast.success("Order deleted successfully");
            setSelectedOrder(null);
            setConfirmDelete(null);
            setRefreshTrigger(prev => prev + 1);
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete order: " + (err.response?.data?.detail || err.message));
        } finally {
            setDeleting(false);
        }
    };

    const handleOrderAction = async (action, orderId) => {
        try {
            if (action === 'verify') {
                await adminAPI.confirmPayment(orderId);
                toast.success("Payment verified successfully!");
            } else if (action === 'ship') {
                await adminAPI.markShipped(orderId);
                toast.success("Order marked as shipped");
            } else if (action === 'deliver') {
                await adminAPI.markDelivered(orderId);
                toast.success("Order marked as delivered");
            } else if (action === 'delete') {
                setConfirmDelete(selectedOrder);
                return;
            }
            setRefreshTrigger(prev => prev + 1);

            if (action !== 'delete' && selectedOrder && selectedOrder.id === orderId) {
                const updatedStatus = action === 'verify' ? 'paid' :
                    action === 'ship' ? 'shipped' : 'delivered';
                setSelectedOrder({ ...selectedOrder, status: updatedStatus });
            }
        } catch (err) {
            console.error(err);
            toast.error("Action failed: " + (err.response?.data?.detail || err.message));
        }
    };

    return (
        <AdminLayout>
            <div className="flex flex-col h-full">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors duration-300">Orders</h1>

                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-gray-400 dark:focus:border-gray-500 w-64 transition-colors duration-300"
                            />
                        </div>
                        <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-700">
                            <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden flex items-center justify-center text-gray-500 dark:text-gray-400">
                                <span className="text-xs">Admin</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex gap-6 relative">
                    <div className={`flex-1 transition-all duration-300 ${selectedOrder ? 'mr-96' : ''}`}>
                        <OrdersSection
                            onSelectOrder={setSelectedOrder}
                            selectedOrderId={selectedOrder?.id}
                            refreshTrigger={refreshTrigger}
                        />
                    </div>

                    {selectedOrder && (
                        <OrderDetailsPanel
                            order={selectedOrder}
                            onClose={() => setSelectedOrder(null)}
                            onAction={handleOrderAction}
                        />
                    )}
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {confirmDelete && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-gray-800 rounded-[2rem] p-8 max-w-sm w-full shadow-2xl border border-gray-100 dark:border-gray-700 transition-colors duration-500"
                        >
                            <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center text-red-600 mb-6 mx-auto transition-colors duration-500">
                                <Trash2 size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white mb-2 transition-colors duration-500">Delete Order?</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-center mb-8 transition-colors duration-500">
                                This will permanently remove order <span className="font-bold text-gray-900 dark:text-white transition-colors duration-500">{confirmDelete.order_number}</span>. Data will be lost forever.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setConfirmDelete(null)}
                                    className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold rounded-xl hover:bg-gray-200 transition-colors duration-500"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDeleteOrder}
                                    disabled={deleting}
                                    className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 shadow-lg shadow-red-200 dark:shadow-none transition-all disabled:opacity-50"
                                >
                                    {deleting ? "Deleting..." : "Delete"}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </AdminLayout>
    );
};

export default AdminOrdersPage;
