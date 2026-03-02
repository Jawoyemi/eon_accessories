import { motion } from 'framer-motion'

const RefundPolicy = () => {
  return (
    <div className="max-w-4xl mx-auto py-16 px-4 pt-24 md:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="prose prose-wine dark:prose-invert max-w-none"
      >
        <h1 className="text-4xl md:text-5xl font-playfair font-bold text-wine-900 border-b border-wine-100 pb-8 mb-12 dark:text-wine-400">Refund & Return Policy</h1>
        
        <div className="space-y-12 text-gray-600 dark:text-gray-300 leading-relaxed text-lg">
          <section>
            <h2 className="text-2xl font-bold text-wine-800 dark:text-wine-400 mb-4">1. Hygiene & Safety</h2>
            <p>
              Due to the personal nature of our products (Bonnets, Pillowcases, and Hair Accessories), we cannot accept returns once the item's original packaging has been opened or the product has been tried on. This is to ensure the hygiene and health safety of all our customers.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-wine-800 dark:text-wine-400 mb-4">2. Damaged or Wrong Items</h2>
            <p>
              If you receive a damaged item or the wrong product entirely, please contact us within 48 hours of delivery. We will arrange for a replacement or a full refund at no additional cost to you.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-wine-800 dark:text-wine-400 mb-4">3. Refund Process</h2>
            <p>
              Approved refunds will be processed back to your original payment method (Bank or Card) within 5-7 working days. Please note that shipping costs are non-refundable unless the return is due to our error.
            </p>
          </section>
        </div>
      </motion.div>
    </div>
  )
}

export default RefundPolicy
