import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Ghost } from 'lucide-react'

const NotFound = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="w-24 h-24 bg-wine-50 dark:bg-wine-900/20 rounded-full flex items-center justify-center mx-auto mb-8">
          <Ghost className="w-12 h-12 text-wine-600" />
        </div>
        <h1 className="text-6xl md:text-8xl font-playfair font-bold text-wine-900 dark:text-wine-400 mb-4 tracking-tighter">404</h1>
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800 dark:text-white mb-6">This page went missing</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-10 max-w-sm mx-auto leading-relaxed">
          The accessory you're looking for might have been moved or doesn't exist anymore.
        </p>
        <button 
          onClick={() => navigate('/shop')}
          className="btn-wine px-10 py-4 text-sm uppercase tracking-widest font-bold shadow-wine hover:shadow-wine-lg transition-all"
        >
          Back to Shop
        </button>
      </motion.div>
    </div>
  )
}

export default NotFound
