import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import AccountLayout from '../components/layout/AccountLayout';
import { removeFromWishlist } from '../redux/slices/wishlistSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { backendAssetUrl } from '../services/api';

const WishlistPage = () => {
    const dispatch = useDispatch();
    const wishlist = useSelector(state => state.wishlist.items || []);

    const handleAddToCart = (product) => {
        dispatch(addToCart({ ...product, quantity: 1 }));
    };

    const handleRemove = (productId) => {
        dispatch(removeFromWishlist(productId));
    };

    return (
        <AccountLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-playfair">My Wishlist</h1>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{wishlist.length} items</span>
                </div>

                {wishlist.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center shadow-sm transition-colors duration-300">
                        <div className="w-16 h-16 bg-orange-50 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Heart className="w-8 h-8 text-orange-600 dark:text-orange-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Your wishlist is empty</h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-6">Save items you love to buy them later.</p>
                        <Link to="/shop" className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-orange-600 text-white font-medium hover:bg-orange-700 transition-colors">
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {wishlist.map((item) => (
                            <div key={item.id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 group hover:shadow-md transition-all duration-300">
                                <div className="relative aspect-square rounded-xl bg-gray-100 dark:bg-gray-700 mb-4 overflow-hidden">
                                    {/* Assuming item.product has image */}
                                    {item.product.image_url ? (
                                        <img
                                            src={backendAssetUrl(item.product.image_url)}
                                            alt={item.product.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            No Image
                                        </div>
                                    )}
                                    <button
                                        onClick={() => handleRemove(item.product.id)}
                                        className="absolute top-3 right-3 p-2 bg-white/80 dark:bg-black/60 backdrop-blur-sm rounded-full text-red-500 hover:bg-white dark:hover:bg-black transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                <h3 className="font-medium text-gray-900 dark:text-white mb-1 truncate">{item.product.name}</h3>
                                <p className="text-orange-600 dark:text-orange-400 font-bold mb-4">₦{item.product.price.toLocaleString()}</p>

                                <button
                                    onClick={() => handleAddToCart(item.product)}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl text-sm font-medium hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
                                >
                                    <ShoppingCart className="w-4 h-4" />
                                    Add to Cart
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AccountLayout>
    );
};
export default WishlistPage;
