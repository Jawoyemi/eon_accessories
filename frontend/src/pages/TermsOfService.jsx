import { motion } from 'framer-motion'

const TermsOfService = () => {
  return (
    <div className="max-w-4xl mx-auto py-16 px-4 pt-24 md:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="prose prose-wine dark:prose-invert max-w-none"
      >
        <h1 className="text-4xl md:text-5xl font-playfair font-bold text-wine-900 border-b border-wine-100 pb-8 mb-12 dark:text-wine-400">Terms of Service</h1>
        
        <div className="space-y-12 text-gray-600 dark:text-gray-300 leading-relaxed text-lg">
          <section>
            <h2 className="text-2xl font-bold text-wine-800 dark:text-wine-400 mb-4">1. Use of Website</h2>
            <p>
              By accessing Eon Accessories, you agree to use the site for lawful purposes. You are responsible for maintaining the confidentiality of your account details.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-wine-800 dark:text-wine-400 mb-4">2. Product Descriptions</h2>
            <p>
              We strive for deep accuracy in color and texture representation. However, due to digital screen variations, we cannot guarantee that your monitor's display of any color will be 100% accurate.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-wine-800 dark:text-wine-400 mb-4">3. Payments</h2>
            <p>
              All payments are processed securely via Paystack. Your financial details are never stored on our servers. Orders will only be processed once payment is confirmed.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-wine-800 dark:text-wine-400 mb-4">4. Shipping & Delivery</h2>
            <p>
              We currently offer pickup-only delivery through our logistics partners at designated points. You will be notified via email/SMS once your package is ready for pickup.
            </p>
          </section>
        </div>
      </motion.div>
    </div>
  )
}

export default TermsOfService
