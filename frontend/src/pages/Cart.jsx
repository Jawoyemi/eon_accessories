import { useDispatch, useSelector } from 'react-redux'
import { updateCartItem, removeFromCart, fetchCart } from '../redux/slices/cartSlice'
import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ChevronRight } from 'lucide-react'
import { backendAssetUrl } from '../services/api'

const Cart = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, subtotal } = useSelector(state => state.cart)

  useEffect(() => {
    dispatch(fetchCart())
  }, [dispatch])

  const handleQuantityChange = (item, newQuantity) => {
    if (newQuantity < 1) return
    dispatch(updateCartItem({ itemId: item.id, quantity: newQuantity }))
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 bg-white dark:bg-gray-900 transition-colors duration-300">
        <div className="w-24 h-24 bg-wine-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-wine-700 dark:text-wine-400" />
        </div>
        <h2 className="text-2xl md:text-3xl font-playfair font-bold text-gray-900 dark:text-white mb-3">
          Your cart is empty
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8 text-center max-w-md">
          Looks like you haven't added anything to your cart yet.
          Explore our collection to find something you love.
        </p>
        <Link
          to="/shop"
          className="btn-wine inline-flex items-center gap-2 group"
        >
          Start Shopping
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb / Header */}
        <div className="mb-8 md:mb-12">
          <h1 className="text-3xl md:text-4xl font-playfair font-bold text-gray-900 dark:text-white mb-4">
            Shopping Cart
          </h1>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <span className="text-wine-700 dark:text-wine-400 font-medium">Cart</span>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span>Checkout</span>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span>Payment</span>
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-12 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="p-6 space-y-8">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row gap-6 pb-8 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0"
                  >
                    {/* Product Image */}
                    <div className="w-full sm:w-32 h-32 flex-shrink-0 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                      <img
                        src={backendAssetUrl(item.product.image_url)}
                        alt={item.product.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white font-playfair mb-1">
                            <Link to={`/product/${item.product.id}`} className="hover:text-wine-700 dark:hover:text-wine-400 transition-colors">
                              {item.product.name}
                            </Link>
                          </h3>
                          <p className="text-wine-700 dark:text-wine-400 font-semibold">
                            ₦{(item.variant?.price || item.product.price).toLocaleString()}
                          </p>
                          {(item.variant || item.product.size) && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              Size: <span className="font-medium text-gray-900 dark:text-gray-300">
                                {item.variant ? item.variant.size : item.product.size}
                              </span>
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => dispatch(removeFromCart(item.id))}
                          className="text-gray-400 hover:text-red-500 transition-colors p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-lg">
                          <button
                            onClick={() => handleQuantityChange(item, item.quantity - 1)}
                            className="p-2 text-gray-600 dark:text-gray-400 hover:text-wine-700 dark:hover:text-wine-400 disabled:opacity-50"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-12 text-center font-medium text-gray-900 dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item, item.quantity + 1)}
                            className="p-2 text-gray-600 dark:text-gray-400 hover:text-wine-700 dark:hover:text-wine-400"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          Total: ₦{((item.variant?.price || item.product.price) * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4 mt-8 lg:mt-0">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sticky top-24">
              <h2 className="text-xl font-playfair font-bold text-gray-900 dark:text-white mb-6">
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Subtotal</span>
                  <span className="font-medium text-gray-900 dark:text-white">₦{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Shipping</span>
                  <span className="text-sm italic">Calculated at checkout</span>
                </div>
                <div className="border-t border-gray-100 dark:border-gray-700 pt-4 mt-4">
                  <div className="flex justify-between items-end">
                    <span className="font-medium text-gray-900 dark:text-white">Total</span>
                    <span className="text-2xl font-bold text-wine-700 dark:text-wine-400">
                      ₦{subtotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full btn-wine flex items-center justify-center gap-2 group"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-4">
                Secure Checkout - SSL Encrypted
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart
