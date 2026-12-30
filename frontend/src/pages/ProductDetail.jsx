import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Helmet } from 'react-helmet-async'
import { fetchProduct, clearCurrentProduct } from '../redux/slices/productsSlice'
import { addToCart, removeFromCart } from '../redux/slices/cartSlice'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { productsAPI } from '../services/api'
import ProductCard from '../components/shop/ProductCard'
import ProductReviewSection from '../components/shop/ProductReviewSection'
import StarRating from '../components/ui/StarRating'
import { motion } from 'framer-motion'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import { backendAssetUrl } from '../services/api'

import { useCartAnimation } from '../context/CartAnimationContext'

function ProductDetail() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { triggerAnimation } = useCartAnimation()
  const { currentProduct: product, isProductLoading } = useSelector(state => state.products)
  const { items: cartItems } = useSelector(state => state.cart)
  const { isAuthenticated } = useSelector(state => state.auth)
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [isRelatedLoading, setIsRelatedLoading] = useState(false)

  useEffect(() => {
    dispatch(fetchProduct(id))
    window.scrollTo(0, 0)
    return () => dispatch(clearCurrentProduct())
  }, [dispatch, id])

  // Fetch related products when product category is available
  useEffect(() => {
    const fetchRelated = async () => {
      if (product?.category) {
        try {
          setIsRelatedLoading(true)
          const res = await productsAPI.getProducts({
            category: product.category,
            limit: 5 // Fetch 5 to filter out current
          })
          // Filter out the current product
          const filtered = res.data.products.filter(p => p.id !== product.id).slice(0, 4)
          setRelatedProducts(filtered)
        } catch (e) {
          console.error(e)
        } finally {
          setIsRelatedLoading(false)
        }
      }
    }
    fetchRelated()
  }, [product?.id, product?.category])

  // Set default variant when product loads
  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0])
    }
  }, [product])

  // Find if item is in cart
  const cartItem = cartItems.find(item =>
    item.product.id === product?.id &&
    (product?.variants?.length > 0 ? item.variant?.id === selectedVariant?.id : true)
  )

  const handleCartAction = async (e) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (cartItem) {
      try {
        await dispatch(removeFromCart(cartItem.id)).unwrap()
      } catch (e) {
        // Error handled by slice
      }
    } else {
      if (product.variants && product.variants.length > 0 && !selectedVariant) {
        alert("Please select a size first")
        return
      }

      // Trigger fly animation
      if (e) {
        triggerAnimation({ x: e.clientX, y: e.clientY });
      }

      try {
        await dispatch(addToCart({
          productId: product.id,
          quantity: 1,
          variantId: selectedVariant?.id
        })).unwrap()
      } catch (e) {
        // Error handled by slice
      }
    }
  }

  if (isProductLoading || !product) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
      <div className="w-12 h-12 border-4 border-wine-200 border-t-wine-600 rounded-full animate-spin"></div>
      <p className="text-gray-500 font-medium animate-pulse">Loading product...</p>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      {product && (
        <Helmet>
          <title>{`${product.name} | Eon Accessories`}</title>
          <meta name="description" content={product.description?.substring(0, 160) || `Buy ${product.name} at Eon Accessories.`} />
          <meta property="og:title" content={`${product.name} | Eon Accessories`} />
          <meta property="og:description" content={product.description?.substring(0, 160) || `Indulge in the luxury of ${product.name}.`} />
          <meta property="og:image" content={backendAssetUrl(product.image_url)} />
          <meta property="og:type" content="product" />
          <meta property="product:price:amount" content={selectedVariant?.price || product.price} />
          <meta property="product:price:currency" content="NGN" />
          <meta name="twitter:title" content={`${product.name} | Eon Accessories`} />
          <meta name="twitter:description" content={product.description?.substring(0, 160)} />
          <meta name="twitter:image" content={backendAssetUrl(product.image_url)} />
        </Helmet>
      )}
      <div className="flex flex-col md:flex-row gap-12 mb-24">
        {/* Image */}
        <div className="md:w-1/2 flex justify-center items-start">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full relative group"
          >
            <img
              src={backendAssetUrl(product.image_url)}
              alt={product.image_alt || product.name}
              className="rounded-3xl shadow-wine-lg w-full aspect-square object-cover bg-white dark:bg-gray-800 transition-transform duration-500 group-hover:scale-[1.02]"
            />
            {product.is_featured && (
              <span className="absolute top-6 left-6 bg-wine-700 text-white px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase">Featured</span>
            )}
          </motion.div>
        </div>

        {/* Details */}
        <div className="md:w-1/2 flex flex-col justify-start pt-4">
          <p className="text-orange-600 dark:text-orange-400 font-bold text-xs tracking-widest uppercase mb-2">{product.category}</p>
          <h1 className="text-4xl font-playfair text-wine-900 dark:text-white font-bold mb-4">{product.name}</h1>

          {/* Average Rating - Quick Jump */}
          <button 
            onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex items-center gap-3 mb-6 group hover:opacity-80 transition-opacity"
          >
            <StarRating rating={product.average_rating || 0} size={18} />
            <span className="text-sm font-bold text-gray-400 group-hover:text-wine-700 dark:group-hover:text-wine-400 transition-colors border-b border-transparent border-dashed group-hover:border-current">
              ({product.review_count} customer reviews)
            </span>
          </button>

          <div className="flex items-center gap-4 mb-4">
            <div className="text-4xl text-wine-800 dark:text-wine-300 font-bold">
              ₦{(selectedVariant?.price || product.price).toLocaleString()}
            </div>
            {product.review_count > 10 && product.average_rating >= 4.5 && (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-orange-100 dark:border-orange-800 animate-pulse">
                <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
                Best Seller
              </span>
            )}
          </div>

          {/* Urgency Indicator - Jumia Vibes */}
          {(selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity) <= 5 && (selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity) > 0 && (
            <motion.div 
              initial={{ opacity:0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm font-bold mb-6 italic"
            >
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              Hurry! Only {selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity} left in stock - order soon!
            </motion.div>
          )}

          <p className="text-gray-600 dark:text-gray-400 mb-10 leading-relaxed text-lg">
            {product.description || "Indulge in the luxury of our premium silk accessories, meticulously handcrafted to protect your hair and elevate your style."}
          </p>

          <div className="space-y-6 mb-10 pb-8 border-b border-gray-100 dark:border-gray-800">
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-3">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Size</span>
                <div className="flex gap-3 flex-wrap">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-6 py-2.5 rounded-xl border-2 transition-all font-medium text-sm ${selectedVariant?.id === variant.id
                        ? 'bg-wine-700 text-white border-wine-700 shadow-wine'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-100 dark:border-gray-700 hover:border-wine-200'
                        } `}
                    >
                      {variant.size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            className={`py-4 rounded-xl font-bold text-sm uppercase tracking-widest transition-all shadow-xl hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3 ${cartItem
              ? 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100'
              : 'bg-wine-900 text-white hover:bg-wine-800 shadow-wine-lg'
              }`}
            onClick={(e) => handleCartAction(e)}
            disabled={!cartItem && (selectedVariant ? selectedVariant.stock_quantity <= 0 : product.stock_quantity <= 0)}
          >
            {cartItem ? 'Remove from Cart' : 'Add to Shopping Bag'}
          </button>
        </div>
      </div>

      {/* Reviews Section */}
      <ProductReviewSection 
        productId={product.id} 
        autoReview={location.state?.autoReview}
      />

      {/* Related Products Section */}
      <section className="mb-20 mt-24">
        <div className="flex justify-between items-end mb-10">
          <div>
            <span className="text-orange-600 font-bold text-[10px] uppercase tracking-[0.2em] mb-2 block font-poppins">Collection</span>
            <h2 className="text-3xl font-playfair font-bold text-wine-900 dark:text-white">You May Also Like</h2>
          </div>
          <Link to="/shop" className="text-wine-700 hover:text-wine-800 font-bold text-sm border-b-2 border-wine-700/20 hover:border-wine-700 transition-all pb-1">View Collection</Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {isRelatedLoading ? (
            [1, 2, 3, 4].map(i => <ProductCardSkeleton key={i} />)
          ) : relatedProducts.length > 0 ? (
            relatedProducts.map(rp => (
              <ProductCard key={rp.id} product={rp} />
            ))
          ) : (
            <p className="col-span-full text-center text-gray-400 py-12">No other products in this category yet.</p>
          )}
        </div>
      </section>
    </div>
  )
}
export default ProductDetail

