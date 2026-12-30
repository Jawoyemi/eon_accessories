import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ordersAPI } from '../services/api'
import { motion } from 'framer-motion'
import { Download, Printer, CheckCircle2, Package, MapPin, User, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { backendAssetUrl } from '../services/api'

const Invoice = () => {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDownloading, setIsDownloading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setIsLoading(true)
        const res = await ordersAPI.getOrder(orderId)
        setOrder(res.data)
      } catch (err) {
        setError('Order not found or access denied.')
      } finally {
        setIsLoading(false)
      }
    }
    fetchOrder()
  }, [orderId])

  const handleDownload = async () => {
    try {
      setIsDownloading(true)
      const res = await ordersAPI.getInvoice(orderId)
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `invoice-EON-${orderId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      alert('Could not download invoice. Please try again later.')
    } finally {
      setIsDownloading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  if (isLoading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
      <div className="w-12 h-12 border-4 border-wine-200 border-t-wine-600 rounded-full animate-spin"></div>
      <p className="text-gray-500 font-medium animate-pulse">Generating your invoice...</p>
    </div>
  )

  if (error || !order) return (
    <div className="max-w-xl mx-auto text-center py-20 px-4">
      <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
        <Package className="w-10 h-10 text-red-500" />
      </div>
      <h2 className="text-3xl font-playfair text-gray-800 dark:text-white font-bold mb-4">Oops!</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8">{error || "We couldn't find that order."}</p>
      <button onClick={() => navigate('/shop')} className="btn-wine">Back to Shop</button>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto py-8 md:py-16 px-4 mb-20">
      {/* Navigation & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 print:hidden">
        <button
          onClick={() => navigate('/profile?tab=orders')}
          className="flex items-center gap-2 text-gray-500 hover:text-wine-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Orders</span>
        </button>
        <div className="flex gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-full text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-all shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Print Invoice</span>
          </button>
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex items-center gap-2 px-5 py-2 bg-wine-700 text-white rounded-full text-sm font-medium hover:bg-wine-800 transition-all shadow-wine disabled:opacity-50"
          >
            {isDownloading ? (
              <span className="flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Working...
              </span>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Save PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Invoice Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-xl overflow-hidden print:border-none print:shadow-none"
      >
        {/* Decorative Header */}
        <div className="h-2 bg-gradient-to-r from-wine-400 via-wine-600 to-wine-800"></div>

        <div className="p-8 md:p-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between gap-8 mb-12">
            <div>
              <h1 className="text-4xl font-playfair font-bold text-wine-800 dark:text-wine-400 mb-2">Eon Accessories</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm italic">Premium Silk & Satin Hair Essentials</p>
              <div className="mt-6 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <p>123 Luxury Lane, Victoria Island</p>
                <p>Lagos, Nigeria</p>
                <p>support@eonaccessories.com</p>
              </div>
            </div>
            <div className="text-left md:text-right">
              <div className="inline-block bg-orange-50 dark:bg-orange-900/10 px-4 py-1 rounded-full text-orange-600 dark:text-orange-400 text-xs font-bold tracking-widest uppercase mb-4">
                Invoice
              </div>
              <p className="text-2xl font-bold dark:text-white">#EON-{String(order.id).padStart(6, '0')}</p>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex md:justify-end gap-4 text-gray-500">
                  <span>Issued on:</span>
                  <span className="font-bold text-gray-900 dark:text-gray-200">{new Date(order.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <div className="flex md:justify-end gap-4 text-gray-500">
                  <span>Status:</span>
                  <span className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider ${order.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                      order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                    }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-12 mb-12 pb-12 border-b border-gray-100 dark:border-gray-800">
            {/* Bill To */}
            <div>
              <div className="flex items-center gap-2 mb-4 text-wine-600 dark:text-wine-400">
                <User className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-widest">Billed To</h3>
              </div>
              <div className="space-y-1 text-gray-800 dark:text-gray-300">
                <p className="font-bold text-lg">{order.user?.first_name} {order.user?.last_name}</p>
                <p className="text-sm">{order.user?.email}</p>
                <p className="text-sm pt-2">{order.user?.address || 'N/A'}</p>
                <p className="text-sm">{order.user?.city}, {order.user?.state}</p>
              </div>
            </div>

            {/* Ship To */}
            <div>
              <div className="flex items-center gap-2 mb-4 text-wine-600 dark:text-wine-400">
                <MapPin className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-widest">Ship To</h3>
              </div>
              <div className="space-y-1 text-gray-800 dark:text-gray-300">
                <p className="font-bold text-lg">{order.shipping_first_name} {order.shipping_last_name}</p>
                <p className="text-sm">{order.shipping_phone}</p>
                <p className="text-sm pt-2">{order.shipping_address}</p>
                <p className="text-sm">{order.shipping_city}, {order.shipping_state}</p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-12">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Ordered Items</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-100 dark:border-gray-800 text-left text-[10px] uppercase tracking-widest text-gray-400">
                    <th className="pb-4 font-bold">Product</th>
                    <th className="pb-4 font-bold text-center">Qty</th>
                    <th className="pb-4 font-bold text-right">Unit Price</th>
                    <th className="pb-4 font-bold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                  {order.order_items?.map((item, idx) => (
                    <tr key={idx} className="group">
                      <td className="py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gray-50 dark:bg-gray-800 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                            {item.product.image_url ? (
                              <img src={backendAssetUrl(item.product.image_url)} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-5 h-5 text-gray-300" />
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white text-sm">{item.product.name}</p>
                            <p className="text-xs text-gray-500">{item.variant?.name || 'Standard'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-6 text-center text-sm font-medium">{item.quantity}</td>
                      <td className="py-6 text-right text-sm">₦{item.price_at_time?.toLocaleString()}</td>
                      <td className="py-6 text-right text-sm font-bold">₦{(item.price_at_time * item.quantity).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary */}
          <div className="flex flex-col md:flex-row justify-between gap-12 pt-12 border-t border-gray-100 dark:border-gray-800">
            <div className="flex-1">
              <div className="bg-orange-50/50 dark:bg-orange-900/5 p-6 rounded-2xl border border-orange-100 dark:border-orange-900/20">
                <h4 className="text-xs font-bold uppercase tracking-widest text-orange-800 dark:text-orange-400 mb-4">Payment Info</h4>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Method</span>
                    <span className="font-bold">Bank Transfer</span>
                  </div>
                  {order.bank_name && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Bank</span>
                      <span className="font-bold">{order.bank_name}</span>
                    </div>
                  )}
                  {order.transfer_reference && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Ref</span>
                      <span className="font-bold font-mono">{order.transfer_reference}</span>
                    </div>
                  )}
                  {order.paid_at && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Paid On</span>
                      <span className="font-bold text-green-600">{new Date(order.paid_at).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="w-full md:w-72 space-y-4 pt-4 md:pt-0">
              <div className="flex justify-between text-gray-500">
                <span className="text-sm">Subtotal</span>
                <span className="font-medium">₦{order.subtotal?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span className="text-sm">Shipping</span>
                <span className="text-green-600 font-medium">{order.shipping_cost === 0 ? 'Free' : `₦${order.shipping_cost?.toLocaleString()}`}</span>
              </div>
              <div className="flex justify-between text-gray-500 border-b border-gray-50 dark:border-gray-800 pb-4">
                <span className="text-sm">Tax</span>
                <span className="font-medium">₦{order.tax?.toLocaleString() || '0'}</span>
              </div>
              <div className="flex justify-between text-xl font-bold pt-2">
                <span className="font-playfair text-wine-900 dark:text-white">Total</span>
                <span className="text-wine-800 dark:text-wine-400">₦{order.total?.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-20 pt-8 border-t border-gray-50 dark:border-gray-800 text-center">
            <p className="text-gray-400 text-xs tracking-widest uppercase font-bold mb-2">Thank you for your purchase</p>
            <p className="text-gray-500 text-[10px]">Returns are accepted within 7 days of delivery in original packaging.</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
export default Invoice

