import { motion, AnimatePresence } from 'framer-motion'
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { removeFromCart, updateCartItem } from '../../redux/slices/cartSlice'
import { backendAssetUrl } from '../../services/api'

const CartDrawer = ({ isOpen, onClose }) => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { items, subtotal } = useSelector((state) => state.cart)

    const handleUpdateQuantity = (itemId, currentQty, delta) => {
        const newQty = currentQty + delta
        if (newQty > 0) {
            dispatch(updateCartItem({ itemId, quantity: newQty }))
        }
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Overlay */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed inset-y-0 right-0 w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl z-[101] flex flex-col"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <ShoppingBag className="w-6 h-6 text-wine-700" />
                                <h2 className="text-xl font-playfair font-bold text-wine-950 dark:text-white">Your Shopping Bag</h2>
                                <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-xs font-bold px-2 py-1 rounded-full">
                                    {items.length}
                                </span>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                            >
                                <X className="w-6 h-6 text-gray-400" />
                            </button>
                        </div>

                        {/* Items List */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {items.length > 0 ? (
                                items.map((item) => (
                                    <div key={item.id} className="flex gap-4 group">
                                        <div className="w-24 h-24 bg-gray-50 dark:bg-gray-800 rounded-2xl overflow-hidden flex-shrink-0 border border-gray-100 dark:border-gray-700">
                                            <img
                                                src={backendAssetUrl(item.product.image_url)}
                                                alt={item.product.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                        </div>

                                        <div className="flex-1 flex flex-col justify-between py-1">
                                            <div>
                                                <div className="flex justify-between items-start">
                                                    <h3 className="font-playfair font-bold text-gray-900 dark:text-white leading-tight">
                                                        {item.product.name}
                                                    </h3>
                                                    <button
                                                        onClick={() => dispatch(removeFromCart(item.id))}
                                                        className="p-1 text-gray-300 hover:text-red-500 transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-medium">
                                                    {item.variant?.size || item.product.size || 'Standard Size'}
                                                </p>
                                            </div>

                                            <div className="flex justify-between items-end">
                                                <div className="flex items-center border border-gray-100 dark:border-gray-700 rounded-lg p-1">
                                                    <button
                                                        onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                                                        className="p-1 hover:text-wine-600 transition-colors"
                                                    >
                                                        <Minus className="w-3 h-3" />
                                                    </button>
                                                    <span className="w-8 text-center text-xs font-bold font-poppins">{item.quantity}</span>
                                                    <button
                                                        onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                                                        className="p-1 hover:text-wine-600 transition-colors"
                                                    >
                                                        <Plus className="w-3 h-3" />
                                                    </button>
                                                </div>
                                                <div className="text-sm font-bold text-wine-900 dark:text-wine-400">
                                                    ₦{(item.quantity * (item.variant?.price || item.product.price)).toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
                                    {/* Decorative subtle background text */}
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] dark:opacity-[0.02]">
                                        <span className="text-[120px] font-black tracking-tighter uppercase whitespace-nowrap -rotate-12">
                                            Eon Sanctuary
                                        </span>
                                    </div>

                                    <div className="relative z-10 space-y-8 max-w-[280px]">
                                        <div className="relative inline-block">
                                            <div className="w-24 h-24 rounded-full border border-gray-100 dark:border-white/5 flex items-center justify-center">
                                                <ShoppingBag className="w-8 h-8 text-gray-200 dark:text-gray-700" />
                                            </div>
                                            <motion.div
                                                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                                                transition={{ duration: 3, repeat: Infinity }}
                                                className="absolute -top-1 -right-1 w-3 h-3 bg-orange-400 rounded-full"
                                            />
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="text-2xl font-playfair font-bold text-gray-900 dark:text-white leading-tight">
                                                Your Ritual <br />
                                                <span className="italic font-normal text-orange-400">Awaits.</span>
                                            </h3>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-[0.2em] font-medium leading-loose">
                                                The cart is currently empty. Curate your collection of silk and satin essentials.
                                            </p>
                                        </div>

                                        <button
                                            onClick={() => { onClose(); navigate('/shop'); }}
                                            className="w-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-4 rounded-xl text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white transition-all shadow-xl group"
                                        >
                                            <span className="flex items-center justify-center gap-3">
                                                Explore Shop <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {items.length > 0 && (
                            <div className="p-8 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-gray-500 font-medium">Subtotal</span>
                                    <span className="text-2xl font-playfair font-bold text-wine-950 dark:text-white">₦{subtotal.toLocaleString()}</span>
                                </div>
                                <div className="space-y-3">
                                    <Link
                                        to="/checkout"
                                        onClick={() => {
                                            // Clear any existing checkout session to ensure fresh start with current cart
                                            sessionStorage.removeItem('checkout_step');
                                            sessionStorage.removeItem('checkout_orderId');
                                            sessionStorage.removeItem('checkout_orderNumber');
                                            sessionStorage.removeItem('checkout_requestKey');
                                            sessionStorage.removeItem('checkout_paymentInitialized');
                                            sessionStorage.removeItem('checkout_orderTotal');
                                            onClose();
                                        }}
                                        className="w-full bg-wine-900 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-wine-800 transition-all shadow-wine-lg"
                                    >
                                        Checkout Now <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </div>
                                <p className="text-[10px] text-center text-gray-400 mt-6 uppercase tracking-widest font-medium">
                                    Secure Checkout Guaranteed
                                </p>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

export default CartDrawer
