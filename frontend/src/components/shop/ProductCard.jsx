import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { addToCart } from "../../redux/slices/cartSlice";
import { addToWishlist } from "../../redux/slices/wishlistSlice";
import { useCartAnimation } from "../../context/CartAnimationContext";
import StarRating from "../ui/StarRating";
import { backendAssetUrl } from "../../services/api";

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { triggerAnimation } = useCartAnimation();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Set default variant if available
  useEffect(() => {
    if (product.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
    }
  }, [product.variants]);

  // Add to cart handler
  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent navigation when clicking cart button
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (product.variants && product.variants.length > 0 && !selectedVariant) {
      alert("Please select a size");
      return;
    }

    // Trigger fly animation
    if (e) {
      triggerAnimation({ x: e.clientX, y: e.clientY });
    }

    setCartLoading(true);
    try {
      await dispatch(addToCart({
        productId: product.id,
        quantity: 1,
        variantId: selectedVariant?.id
      })).unwrap();
    } catch (error) {
      // Error handled by slice
    }
    setCartLoading(false);
  };

  // Add to wishlist handler
  const handleAddToWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent navigation when clicking wishlist button
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setWishlistLoading(true);
    try {
      await dispatch(addToWishlist(product.id)).unwrap();
    } catch (error) {
      // Error handled by slice
    }
    setWishlistLoading(false);
  };

  return (
    <div className="group relative bg-white dark:bg-gray-800 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl border border-gray-100 dark:border-gray-700">
      <Link to={`/product/${product.id}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-700">
          <img
            src={backendAssetUrl(product.image_url)}
            alt={product.image_alt || product.name}
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
            onError={e => { e.target.src = "/placeholder.jpg"; }}
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
            {!product.in_stock && (
              <span className="bg-gray-900 text-white text-[10px] md:text-xs px-2 py-1 font-medium uppercase tracking-wider">
                Sold Out
              </span>
            )}
            {product.is_featured && (
              <span className="bg-wine-700 text-white text-[10px] md:text-xs px-2 py-1 font-medium uppercase tracking-wider">
                Featured
              </span>
            )}
            {product.is_reversible && (
              <span className="bg-green-600 text-white text-[10px] md:text-xs px-2 py-1 font-medium uppercase tracking-wider">
                Reversible
              </span>
            )}
            {product.has_wrap && (
              <span className="bg-blue-600 text-white text-[10px] md:text-xs px-2 py-1 font-medium uppercase tracking-wider">
                With Wrap
              </span>
            )}
          </div>

          {/* Wishlist Button (Always Visible) */}
          <button
            onClick={handleAddToWishlist}
            disabled={wishlistLoading || (selectedVariant ? selectedVariant.stock_quantity <= 0 : product.stock_quantity <= 0)}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white text-gray-900 shadow-sm hover:shadow transition-all z-10 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Add to Wishlist"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>

          {/* Mobile Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={cartLoading || (selectedVariant ? selectedVariant.stock_quantity <= 0 : product.stock_quantity <= 0)}
            className="md:hidden absolute bottom-3 right-3 p-2 rounded-full bg-wine-700 text-white shadow-lg z-10 active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Add to Cart"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </button>

          {/* Desktop Quick Actions Overlay */}
          <div className="hidden md:flex absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 gap-2 bg-gradient-to-t from-black/70 to-transparent pt-8 z-10">
            <button
              onClick={handleAddToCart}
              disabled={cartLoading || (selectedVariant ? selectedVariant.stock_quantity <= 0 : product.stock_quantity <= 0)}
              className="flex-1 bg-wine-700 text-white py-2.5 px-4 font-medium text-sm rounded hover:bg-wine-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cartLoading ? "Adding..." : "Add to Cart"}
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-3 md:p-5">
          <p className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
            {product.category}
          </p>
          <h3 className="font-playfair text-sm md:text-lg font-medium text-gray-900 dark:text-white mb-1 md:mb-1 truncate group-hover:text-wine-700 dark:group-hover:text-wine-400 transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-2">
            <StarRating rating={product.average_rating || 0} size={14} />
            {product.review_count > 0 && (
              <span className="text-[10px] text-gray-400">({product.review_count})</span>
            )}
          </div>

          {/* Size Selection */}
          {product.variants && product.variants.length > 0 && (
            <div className="mb-2">
              <div className="flex gap-1 flex-wrap">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedVariant(variant);
                    }}
                    className={`text-[10px] md:text-xs px-2 py-1 rounded border transition-colors ${selectedVariant?.id === variant.id
                      ? 'bg-wine-700 text-white border-wine-700'
                      : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-wine-500'
                      }`}
                  >
                    {variant.size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock Info */}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            {product.size && !product.variants?.length && (
              <span className="text-[10px] md:text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
                Size: {product.size}
              </span>
            )}
            {selectedVariant ? (
              <span className={`text-[10px] md:text-xs px-2 py-0.5 rounded font-medium ${selectedVariant.stock_quantity > 0
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                }`}>
                {selectedVariant.stock_quantity > 0 ? `${selectedVariant.stock_quantity} in stock` : 'Out of stock'}
              </span>
            ) : (
              <span className={`text-[10px] md:text-xs px-2 py-0.5 rounded font-medium ${product.stock_quantity > 0
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                }`}>
                {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of stock'}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-wine-700 dark:text-wine-400 font-semibold text-sm md:text-lg">
              ₦{(selectedVariant?.price || product.price).toLocaleString()}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;





