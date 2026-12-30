import { motion, AnimatePresence } from 'framer-motion'
import { X, Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { removeFromWishlist } from '../../redux/slices/wishlistSlice'
import { addToCart } from '../../redux/slices/cartSlice'
import toast from 'react-hot-toast'
import { backendAssetUrl } from '../../services/api'

const WishlistDrawer = ({ isOpen, onClose }) => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { items } = useSelector((state) => state.wishlist)

    const handleMoveToBag = async (wishlistItem) => {
        try {
            await dispatch(addToCart({
                productId: wishlistItem.product_id,
                quantity: 1,
                variantId: wishlistItem.product.variants?.[0]?.id
            })).unwrap()
            toast.success('Added to bag!')
        } catch (error) {
            toast.error('Failed to add to bag')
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
                                <Heart className="w-6 h-6 text-wine-600 fill-wine-600" />
                                <h2 className="text-xl font-playfair font-bold text-wine-950 dark:text-white">Saved Items</h2>
                                <span className="bg-wine-50 dark:bg-wine-900/30 text-wine-700 dark:text-wine-400 text-xs font-bold px-2 py-1 rounded-full">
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
                                                        onClick={() => dispatch(removeFromWishlist(item.product_id))}
                                                        className="p-1 text-gray-300 hover:text-red-500 transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <p className="text-sm font-bold text-wine-900 dark:text-wine-400 mt-1">
                                                    ₦{item.product.price.toLocaleString()}
                                                </p>
                                            </div>

                                            <div className="flex justify-between items-end">
                                                <button
                                                    onClick={() => handleMoveToBag(item)}
                                                    className="text-xs font-bold text-wine-700 dark:text-wine-400 flex items-center gap-1 hover:gap-2 transition-all p-2 bg-wine-50 dark:bg-wine-900/20 rounded-lg"
                                                >
                                                    Add to Bag <ShoppingBag className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
                                    {/* Decorative subtle background text */}
                                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none opacity-[0.03] dark:opacity-[0.02]">
                                        <span className="text-[120px] font-black tracking-tighter uppercase whitespace-nowrap rotate-90">
                                            Sanctuary
                                        </span>
                                    </div>

                                    <div className="relative z-10 space-y-8 max-w-[280px]">
                                        <div className="relative inline-block">
                                            <div className="w-24 h-24 rounded-full border border-gray-100 dark:border-white/5 flex items-center justify-center">
                                                <Heart className="w-8 h-8 text-gray-200 dark:text-gray-700" />
                                            </div>
                                            <motion.div
                                                animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.6, 0.3] }}
                                                transition={{ duration: 4, repeat: Infinity }}
                                                className="absolute inset-0 bg-red-400/10 rounded-full"
                                            />
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="text-2xl font-playfair font-bold text-gray-900 dark:text-white leading-tight">
                                                A Gallery of <br />
                                                <span className="italic font-normal text-orange-400">Desire.</span>
                                            </h3>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-[0.2em] font-medium leading-loose">
                                                Your wishlist is waiting for its first treasure. Save the pieces you love for a future ritual.
                                            </p>
                                        </div>

                                        <button
                                            onClick={() => { onClose(); navigate('/shop'); }}
                                            className="w-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-4 rounded-xl text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-wine-700 dark:hover:bg-wine-700 dark:hover:text-white transition-all shadow-xl group"
                                        >
                                            <span className="flex items-center justify-center gap-3">
                                                Discover Favorites <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {items.length > 0 && (
                            <div className="p-8 border-t border-gray-100 dark:border-gray-800">
                                <button
                                    onClick={() => { onClose(); navigate('/shop'); }}
                                    className="w-full bg-wine-900 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-wine-800 transition-all shadow-wine-lg"
                                >
                                    Continue Shopping <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

export default WishlistDrawer
