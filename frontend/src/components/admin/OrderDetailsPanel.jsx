import { X, Mail, Phone, MessageCircle, RotateCcw, Eye, User as UserIcon, Package } from 'lucide-react';
import { backendAssetUrl } from '../../services/api';

const OrderDetailsPanel = ({ order, onClose, onAction }) => {
    if (!order) return null;

    return (
        <div className="w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 h-full overflow-y-auto fixed right-0 top-0 pt-4 pb-20 shadow-xl z-50 transition-colors duration-300">
            <div className="px-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">{order.order_number}</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </button>
                </div>

                <div className="flex items-center gap-3 mb-6">
                    <span className={`px-3 py-1 rounded-lg text-sm font-medium ${order.status === 'paid' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                        order.status === 'delivered' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                            order.status === 'shipped' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        }`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 text-sm">
                        {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>

                {/* Customer Info */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-3 overflow-hidden flex items-center justify-center text-2xl">
                        <UserIcon size={32} className="text-gray-400" />
                    </div>
                    <h3 className="font-bold text-lg mb-1 text-gray-900 dark:text-white">
                        {order.user ? `${order.user.first_name} ${order.user.last_name}` : `Customer #${order.user_id}`}
                    </h3>
                </div>

                {/* Order Items */}
                <div className="mb-8">
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-4">Order items</h4>
                    <div className="space-y-4">
                        {order.order_items && order.order_items.length > 0 ? (
                            order.order_items.map((item, index) => (
                                <div key={index} className="flex gap-4">
                                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden shrink-0">
                                        {item.product?.image_url ? (
                                            <img
                                                src={backendAssetUrl(item.product.image_url)}
                                                alt={item.product.name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-500">
                                                <Package size={24} className="text-gray-400" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-medium text-sm text-gray-900 dark:text-white truncate" title={item.product?.name}>
                                            {item.product?.name || 'Product Item'}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-sm text-gray-900 dark:text-gray-300">₦{item.price_at_time?.toLocaleString()}</p>
                                            <span className="text-xs text-gray-500">× {item.quantity}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-sm text-gray-400 italic">No items details available</div>
                        )}
                    </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-700 mb-8">
                    <span className="font-medium text-gray-500 dark:text-gray-400">Total</span>
                    <span className="text-xl font-bold text-gray-900 dark:text-white">₦{order.total.toLocaleString()}</span>
                </div>

                {/* Payment Proof */}
                {order.payment_proof_url && (
                    <div className="mb-8 p-4 bg-orange-50 dark:bg-orange-950/20 rounded-xl border border-orange-100 dark:border-orange-900/30">
                        <h4 className="text-xs font-bold text-orange-800 dark:text-orange-400 uppercase tracking-widest mb-3">Payment Receipt</h4>
                        <a
                            href={order.payment_proof_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block relative group overflow-hidden rounded-lg aspect-video bg-gray-100"
                        >
                            <img
                                src={order.payment_proof_url}
                                alt="Payment Proof"
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Eye className="text-white w-8 h-8" />
                            </div>
                        </a>
                        <p className="text-[10px] text-orange-600 dark:text-orange-500 mt-2 text-center italic">Click image to view full size</p>
                    </div>
                )}

                {/* Actions */}
                <div className="flex flex-col gap-3">
                    {order.status === 'pending' && (
                        <button
                            type="button"
                            onClick={() => onAction('verify', order.id)}
                            className="w-full bg-[#1a1c23] dark:bg-black text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-gray-800 dark:hover:bg-gray-900 active:scale-95 transition-transform"
                        >
                            <span>Verify Payment</span>
                            <Eye className="w-4 h-4" />
                        </button>
                    )}

                    {order.status === 'paid' && (
                        <div className="flex gap-3">
                            <button
                                onClick={() => onAction('ship', order.id)}
                                className="flex-1 bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-blue-200 dark:hover:bg-blue-900/60"
                            >
                                <span>Ship Order</span>
                                <MessageCircle className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => onAction('deliver', order.id)}
                                className="flex-1 bg-[#fefce8] text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-yellow-100 dark:hover:bg-yellow-900/60"
                            >
                                <span>Deliver</span>
                                <RotateCcw className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {order.status === 'shipped' && (
                        <button
                            onClick={() => onAction('deliver', order.id)}
                            className="w-full bg-[#fefce8] text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-yellow-100 dark:hover:bg-yellow-900/60"
                        >
                            <span>Mark as Delivered</span>
                            <RotateCcw className="w-4 h-4" />
                        </button>
                    )}

                    <button
                        onClick={() => onAction('delete', order.id)}
                        className="w-full border border-red-200 dark:border-red-900 text-red-500 dark:text-red-400 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                        <span>Delete Order</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailsPanel;
