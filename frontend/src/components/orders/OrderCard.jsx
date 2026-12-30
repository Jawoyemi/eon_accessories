import { Package, CheckCircle, Download, ArrowRight, Clock, MapPin, ChevronDown, ChevronUp, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../redux/slices/cartSlice';
import { setCartOpen } from '../../redux/slices/uiSlice';
import toast from 'react-hot-toast';
import { backendAssetUrl } from '../../services/api';

const OrderCard = ({ order }) => {
    const dispatch = useDispatch();
    const [isExpanded, setIsExpanded] = useState(false);
    const steps = ['pending', 'paid', 'shipped', 'delivered'];
    const currentStatusIndex = steps.indexOf(order.status);

    const getStatusColor = (status) => {
        switch (status) {
            case 'delivered': return 'bg-green-500';
            case 'cancelled': return 'bg-red-500';
            case 'shipped': return 'bg-blue-500';
            default: return 'bg-orange-500';
        }
    };

    const getStatusBg = (status) => {
        switch (status) {
            case 'delivered': return 'bg-green-50 text-green-700 dark:bg-green-900/10 dark:text-green-400';
            case 'cancelled': return 'bg-red-50 text-red-700 dark:bg-red-900/10 dark:text-red-400';
            case 'shipped': return 'bg-blue-50 text-blue-700 dark:bg-blue-900/10 dark:text-blue-400';
            default: return 'bg-orange-50 text-orange-700 dark:bg-orange-900/10 dark:text-orange-400';
        }
    };

    const handleReorder = async () => {
        try {
            const promises = order.order_items.map(item =>
                dispatch(addToCart({
                    productId: item.product_id,
                    quantity: item.quantity,
                    variantId: item.variant_id
                })).unwrap()
            );

            await Promise.all(promises);
            dispatch(setCartOpen(true));
            toast.success('All items added to bag!');
        } catch (error) {
            console.error('Reorder error:', error);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300 group">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">

                {/* Left: Basic Info & Items */}
                <div className="flex flex-1 items-center gap-4">
                    <div className="flex -space-x-4 flex-shrink-0">
                        {order.order_items?.slice(0, 3).map((item, idx) => (
                            <div key={item.id} className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-white dark:border-gray-800 shadow-sm" style={{ zIndex: 10 - idx }}>
                                <img src={backendAssetUrl(item.product?.image_url)} alt="" className="w-full h-full object-cover" />
                            </div>
                        ))}
                        {order.order_items?.length > 3 && (
                            <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-700 border-2 border-white dark:border-gray-800 shadow-sm flex items-center justify-center text-[10px] font-bold text-gray-500 z-0">
                                +{order.order_items.length - 3}
                            </div>
                        )}
                    </div>

                    <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Order #{order.order_number}</span>
                            <span className="w-1 h-1 rounded-full bg-gray-200" />
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(order.created_at).toLocaleDateString()}</span>
                        </div>
                        <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">
                            {order.order_items?.[0]?.product?.name || 'Accessories Order'}
                            {order.order_items?.length > 1 && <span className="text-gray-400 ml-1"> & {order.order_items.length - 1} more</span>}
                        </h3>
                        <p className="text-sm font-bold text-wine-900 dark:text-wine-400 mt-1">
                            ₦{order.total.toLocaleString()}
                        </p>
                    </div>
                </div>

                {/* Center: Minimalist Segmented Status Bar */}
                <div className="flex flex-col gap-2 min-w-[140px]">
                    <div className="flex items-center justify-between mb-1">
                        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-widest ${getStatusBg(order.status)}`}>
                            {order.status}
                        </span>
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                            {currentStatusIndex >= 0 ? `${Math.round(((currentStatusIndex + 1) / steps.length) * 100)}%` : '0%'}
                        </span>
                    </div>
                    <div className="flex gap-1 h-1.5">
                        {steps.map((step, idx) => (
                            <div
                                key={step}
                                className={`flex-1 rounded-full transition-all duration-500 ${idx <= currentStatusIndex
                                    ? getStatusColor(order.status)
                                    : 'bg-gray-100 dark:bg-gray-700'
                                    } ${idx === currentStatusIndex ? 'animate-pulse' : ''}`}
                            />
                        ))}
                    </div>
                    <p className="text-[9px] text-gray-400 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {order.status === 'delivered' ? 'Delivered successfully' : 'Arriving in 3-5 business days'}
                    </p>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 lg:pl-6 lg:border-l border-gray-50 dark:border-gray-700/50">
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className={`p-3 rounded-2xl border border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400 transition-all shadow-sm ${isExpanded ? 'bg-gray-50 dark:bg-gray-700 text-wine-700' : ''}`}
                        title="View Items"
                    >
                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                    <Link
                        to={`/invoice/${order.id}`}
                        className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-[10px] font-bold uppercase tracking-widest hover:text-wine-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm"
                        title="Invoice"
                    >
                        <Download className="w-3.5 h-3.5" />
                        Invoice
                    </Link>
                    <button
                        onClick={handleReorder}
                        className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-[10px] font-bold uppercase tracking-widest hover:bg-black dark:hover:bg-gray-100 transition-all shadow-sm group/btn"
                    >
                        Reorder <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>

            {/* Expanded Items List */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="pt-6 mt-6 border-t border-gray-50 dark:border-gray-700/50 space-y-4">
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-2">Order Items</h4>
                            <div className="bg-gray-50 dark:bg-gray-900/40 rounded-2xl p-2 space-y-1">
                                {order.order_items?.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between p-3 hover:bg-white dark:hover:bg-gray-800 rounded-xl transition-all group/item">
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-xl overflow-hidden shadow-sm">
                                                <img src={backendAssetUrl(item.product?.image_url)} alt={item.product?.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <h5 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-tight">{item.product?.name}</h5>
                                                <p className="text-xs text-gray-500 mt-0.5">Quantity: {item.quantity} • {item.variant?.size ? `Size: ${item.variant.size}` : 'Standard'}</p>
                                                <p className="text-xs font-bold text-wine-700 dark:text-wine-400 mt-1">₦{((item.price) || (item.product?.price)).toLocaleString()}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Link
                                                to={`/product/${item.product_id}`}
                                                className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-wine-700 hover:bg-wine-50 dark:hover:bg-wine-900/20 rounded-lg transition-all"
                                            >
                                                View Product
                                            </Link>
                                            {order.status === 'delivered' && (
                                                <Link
                                                    to={`/product/${item.product_id}`}
                                                    state={{ from: 'order', autoReview: true }}
                                                    className="flex items-center gap-2 px-4 py-2 bg-wine-700 text-white text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-wine-800 shadow-wine transition-all"
                                                >
                                                    <Star size={12} fill="currentColor" />
                                                    Review
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default OrderCard;
