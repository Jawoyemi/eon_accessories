import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { PaystackButton } from 'react-paystack'
import { ordersAPI, paymentsAPI, backendAssetUrl } from '../services/api'
import { CreditCard, CheckCircle2, MapPin, Camera, Package, ShieldCheck } from 'lucide-react'
import { motion } from 'framer-motion'

const PAYSTACK_PUBLIC_KEY = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY

const Checkout = () => {
  const { items, subtotal } = useSelector(state => state.cart)
  const { user } = useSelector(state => state.auth)
  // Initialize state from sessionStorage if available to handle refreshes
  const [step, setStep] = useState(() => {
    return parseInt(sessionStorage.getItem('checkout_step')) || 1
  })
  const { register, handleSubmit, formState: { errors } } = useForm()
  const [orderId, setOrderId] = useState(() => {
    return sessionStorage.getItem('checkout_orderId') || null
  })
  const [orderNumber, setOrderNumber] = useState(() => {
    return sessionStorage.getItem('checkout_orderNumber') || null
  })
  // Store order total separately so it survives page refreshes
  const [orderTotal, setOrderTotal] = useState(() => {
    const saved = sessionStorage.getItem('checkout_orderTotal')
    return saved ? parseFloat(saved) : null
  })
  const [isProcessing, setIsProcessing] = useState(false)
  // Track if payment was already initialized to prevent duplicates during network issues
  const [paymentInitialized, setPaymentInitialized] = useState(() => {
    return sessionStorage.getItem('checkout_paymentInitialized') === 'true'
  })
  const [requestKey] = useState(() => {
    const savedKey = sessionStorage.getItem('checkout_requestKey')
    if (savedKey) return savedKey
    const newKey = `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    sessionStorage.setItem('checkout_requestKey', newKey)
    return newKey
  })
  const navigate = useNavigate()
  
  // Use orderTotal if available (for page refreshes), otherwise use cart subtotal
  const paymentAmount = orderTotal || subtotal

  // Update sessionStorage when state changes
  useEffect(() => {
    sessionStorage.setItem('checkout_step', step.toString())
    if (orderId) sessionStorage.setItem('checkout_orderId', orderId)
    if (orderNumber) sessionStorage.setItem('checkout_orderNumber', orderNumber)
    if (orderTotal) sessionStorage.setItem('checkout_orderTotal', orderTotal.toString())
  }, [step, orderId, orderNumber, orderTotal])

  // Clear checkout session on success
  useEffect(() => {
    if (step === 3) {
      sessionStorage.removeItem('checkout_step')
      sessionStorage.removeItem('checkout_orderId')
      sessionStorage.removeItem('checkout_orderNumber')
      sessionStorage.removeItem('checkout_requestKey')
      sessionStorage.removeItem('checkout_paymentInitialized')
      sessionStorage.removeItem('checkout_orderTotal')
    }
  }, [step])

  // Handle redirect back from Paystack
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get('status');
    const id = params.get('order_id');
    const ref = params.get('reference');
    
    // Reset payment initialized flag on fresh page load to prevent button being stuck "stagnant" 
    // if a previous attempt failed or hung. We only keep it if we just redirected with success.
    if (step === 2 && status !== 'success') {
      setPaymentInitialized(false);
      sessionStorage.removeItem('checkout_paymentInitialized');
    }

    if (status === 'success' && ref) {
      setOrderId(id);
      setIsProcessing(true);
      
      // Fetch full order to get order_number
      ordersAPI.getOrder(id).then(res => {
         setOrderNumber(res.data.order_number)
      }).catch(err => console.error(err));

      // Call Go service to verify and update DB immediately
      paymentsAPI.verifyPayment(ref)
        .then(() => setStep(3))
        .catch(() => alert("Verification pending. We will update your order soon."))
        .finally(() => setIsProcessing(false));
    }
  }, []);

  // Scroll to top when step changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  const handleOrder = async (data) => {
    try {
      setIsProcessing(true)
      const res = await ordersAPI.createOrder({
        ...data,
        items: items.map(i => ({
          product_id: i.product.id,
          variant_id: i.variant_id,
          quantity: i.quantity
        })),
      }, requestKey)
      setOrderId(res.data.id)
      setOrderNumber(res.data.order_number)
      // Save order total for page refresh persistence
      setOrderTotal(res.data.total || subtotal)
      setStep(2)
    } catch (e) {
      alert("Failed to create order. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const handlePaystackSuccess = async (reference) => {
    try {
      setIsProcessing(true)
      await ordersAPI.verifyPaystackPayment(reference.reference)
      setStep(3)
    } catch (e) {
      alert("Payment verification failed. Please contact support.")
    } finally {
      setIsProcessing(false)
    }
  }

  const componentProps = {
    email: user?.email,
    amount: paymentAmount * 100, // Total in kobo
    metadata: {
      order_id: orderId,
      custom_fields: [
        { display_name: "Order ID", variable_name: "order_id", value: orderId }
      ]
    },
    publicKey: PAYSTACK_PUBLIC_KEY,
    text: "Pay with Paystack",
    onSuccess: (ref) => handlePaystackSuccess(ref),
    onClose: () => alert("Payment cancelled"),
  }

  if (items.length === 0 && step !== 3) return (
    <div className="max-w-xl mx-auto py-12 text-center">
      <p className="mb-6 text-lg">Your cart is empty.</p>
      <button className="btn-wine" onClick={() => navigate('/shop')}>Back to Shop</button>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto py-8 md:py-12 px-4">
      <div className="flex flex-col md:flex-row gap-8">

        {/* Left Side: Forms */}
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-playfair text-wine-900 font-bold mb-6">Checkout</h1>

          {step === 1 && (
            <motion.form
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              onSubmit={handleSubmit(handleOrder)}
              className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"
            >
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-1 dark:text-white transition-colors">Shipping Information</h2>
                <p className="text-gray-500 dark:text-gray-400 text-xs mb-6 font-medium bg-orange-50 dark:bg-orange-900/10 p-3 rounded-lg border border-orange-100 dark:border-orange-900/20 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-600" /> <span><b>Pickup Only</b> from our transport partners. Enter your city to find the nearest point.</span>
                </p>

                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">First Name</label>
                    <input {...register('shipping_first_name', { required: true })} placeholder="John" className="input-wine w-full !py-2 !text-sm" />
                    {errors.shipping_first_name && <span className="text-red-500 text-xs font-bold">Required</span>}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Last Name</label>
                    <input {...register('shipping_last_name', { required: true })} placeholder="Doe" className="input-wine w-full !py-2 !text-sm" />
                    {errors.shipping_last_name && <span className="text-red-500 text-xs font-bold">Required</span>}
                  </div>
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phone Number</label>
                    <input {...register('shipping_phone', { required: true })} placeholder="080..." className="input-wine w-full !py-2 !text-sm" />
                    {errors.shipping_phone && <span className="text-red-500 text-xs font-bold">Required</span>}
                  </div>
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pick-up City</label>
                    <input {...register('shipping_city', { required: true })} placeholder="e.g. Ibadan" className="input-wine w-full !py-2 !text-sm" />
                    {errors.shipping_city && <span className="text-red-500 text-xs font-bold">Required</span>}
                  </div>
                  <div className="col-span-2 md:col-span-1 space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">State</label>
                    <input {...register('shipping_state', { required: true })} placeholder="e.g. Oyo" className="input-wine w-full !py-2 !text-sm" />
                    {errors.shipping_state && <span className="text-red-500 text-xs font-bold">Required</span>}
                  </div>
                  <div className="col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Order Notes</label>
                    <textarea {...register('order_notes')} placeholder="Optional notes..." className="input-wine w-full h-20 resize-none !py-2 !text-sm" />
                  </div>
                </div>
              </div>
              <button 
                type="submit" 
                disabled={isProcessing}
                className="btn-wine w-full py-3 text-base shadow-wine hover:shadow-wine-lg transition-all disabled:opacity-50"
              >
                {isProcessing ? 'Creating Order...' : 'Continue to Payment'}
              </button>
            </motion.form>
          )}

          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center"
            >
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CreditCard className="w-8 h-8 text-blue-600" />
              </div>
              
              <h2 className="text-2xl font-playfair font-bold text-wine-900 dark:text-white mb-2">Secure Payment</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-8 max-w-sm mx-auto">
                Your order <b>#{orderNumber || orderId}</b> is ready. Pay securely via Paystack using Card, Bank Transfer, or USSD.
              </p>

              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-6 mb-8 flex flex-col items-center">
                <span className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Total Amount</span>
                <span className="text-3xl font-bold text-wine-900 dark:text-wine-400">₦{paymentAmount.toLocaleString()}</span>
              </div>

              <div className="space-y-4">
                <button
                  onClick={async () => {
                    // Prevent duplicate payment initialization
                    if (paymentInitialized) {
                      alert("Payment is being processed. Please wait or check your order status.");
                      return;
                    }
                    
                    try {
                      setIsProcessing(true);
                      setPaymentInitialized(true);
                      sessionStorage.setItem('checkout_paymentInitialized', 'true');
                      
                      // Ensure orderId is a number (sessionStorage stores strings)
                      const numericOrderId = parseInt(orderId, 10);
                      if (isNaN(numericOrderId)) {
                        throw new Error("Invalid order ID");
                      }
                      
                      const res = await paymentsAPI.initializePayment({
                        order_id: numericOrderId,
                        amount: paymentAmount
                      });
                      
                      if (res.data?.data?.authorization_url) {
                        window.location.href = res.data.data.authorization_url;
                      } else {
                        throw new Error("Invalid response from payment service");
                      }
                    } catch (e) {
                      console.error(e);
                      // Handle "already paid" response from server (HTTP 409 Conflict)
                      if (e.response?.status === 409) {
                        alert("This order has already been paid! Redirecting to your orders...");
                        sessionStorage.removeItem('checkout_paymentInitialized');
                        navigate('/orders');
                        return;
                      }
                      // Reset lock on error so user can retry
                      setPaymentInitialized(false);
                      sessionStorage.removeItem('checkout_paymentInitialized');
                      
                      const errorMsg = e.response?.data?.error || e.message || "Failed to initialize payment";
                      alert(`Error: ${errorMsg}. Please try again or contact support.`);
                    } finally {
                      setIsProcessing(false);
                    }
                  }}
                  disabled={isProcessing || paymentInitialized}
                  className="w-full bg-wine-700 text-white py-4 rounded-xl font-bold text-sm uppercase tracking-widest shadow-wine hover:bg-wine-800 transition-all hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {isProcessing ? 'Connecting...' : paymentInitialized ? 'Payment in Progress...' : 'Pay with Paystack'}
                </button>

                <button
                  onClick={() => {
                    // Clear order session data and go back to step 1
                    setOrderId(null);
                    setOrderNumber(null);
                    setOrderTotal(null);
                    setPaymentInitialized(false);
                    sessionStorage.removeItem('checkout_orderId');
                    sessionStorage.removeItem('checkout_orderNumber');
                    sessionStorage.removeItem('checkout_orderTotal');
                    sessionStorage.removeItem('checkout_paymentInitialized');
                    setStep(1);
                  }}
                  disabled={isProcessing}
                  className="w-full bg-transparent text-gray-400 py-2 text-[10px] font-bold uppercase tracking-widest hover:text-wine-700 transition-colors disabled:opacity-0"
                >
                  ← Edit Shipping Details / Start Over
                </button>
                
                <div className="flex items-center justify-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                  <ShieldCheck className="w-3 h-3" />
                  Secured by Paystack (via Eon Payments)
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-16 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl overflow-hidden relative"
            >
              {/* Confetti-like decoration */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 via-emerald-500 to-green-600"></div>

              <div className="w-20 h-20 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6 transform hover:scale-110 transition-transform">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>

              <h2 className="text-3xl font-playfair font-bold text-wine-900 dark:text-white mb-2">Order Received!</h2>
              <p className="text-gray-500 text-sm max-w-sm mx-auto mb-8 px-4">
                We've received your transfer details. Your order <b>#{orderNumber || orderId}</b> is now being verified.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center px-6">
                <button
                  className="btn-wine flex items-center justify-center gap-2"
                  onClick={() => navigate(`/invoice/${orderId}`)}
                >
                  <Package className="w-4 h-4" />
                  View Invoice
                </button>
                <button
                  className="px-6 py-3 rounded-lg font-medium border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all text-sm"
                  onClick={() => navigate('/orders')}
                >
                  Track Order
                </button>
              </div>

              <div className="mt-12 pt-8 border-t border-gray-50 dark:border-gray-700/50">
                <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">What's Next?</p>
                <div className="flex justify-center gap-8 mt-6">
                  <div className="flex flex-col items-center gap-2 opacity-50">
                    <div className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-xs">1</div>
                    <span className="text-[10px] font-bold">Verification</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 opacity-30">
                    <div className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-xs">2</div>
                    <span className="text-[10px] font-bold">Preparation</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 opacity-30">
                    <div className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-xs">3</div>
                    <span className="text-[10px] font-bold">Pickup</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Side: Order Summary */}
        <div className="w-full md:w-80 lg:w-96">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 sticky top-24">
            <h3 className="text-lg font-bold mb-4 dark:text-white">Order Summary</h3>
            <div className="space-y-3 mb-6 max-h-[30vh] overflow-y-auto pr-2 custom-scrollbar">
              {items.map((item, idx) => (
                <div key={idx} className="flex gap-3 items-center">
                  <div className="w-12 h-12 bg-gray-50 dark:bg-gray-900 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden border border-gray-100 dark:border-gray-700">
                    {item.product.image_url ? (
                      <img src={backendAssetUrl(item.product.image_url)} alt="" className="w-full h-full object-cover" />
                    ) : '📦'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold dark:text-white truncate">{item.product.name}</p>
                    <p className="text-[10px] text-gray-500">Qty: {item.quantity} • {item.variant?.size || 'Standard'}</p>
                  </div>
                  <p className="text-xs font-bold dark:text-white">₦{((item.variant?.price || item.product.price) * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-gray-100 dark:border-gray-700 pt-4 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>₦{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Shipping</span>
                <span className="text-green-600 font-medium">Free (Pickup)</span>
              </div>
              <div className="flex justify-between text-lg font-bold dark:text-white pt-2">
                <span>Total</span>
                <span className="text-wine-900 dark:text-orange-400">₦{subtotal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
export default Checkout
