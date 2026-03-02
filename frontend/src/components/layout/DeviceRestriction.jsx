import { useState, useEffect } from 'react';
import { Smartphone, Monitor, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const DeviceRestriction = ({ children }) => {
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const checkDevice = () => {
      const width = window.innerWidth;
      // Typical tablet range: 768px to 1180px (iPad Pro 12.9 is 1024x1366)
      // If we want to be strict and only allow Phones (< 768) and PCs (> 1180)
      const isTabletRange = width >= 768 && width <= 1180;
      setIsTablet(isTabletRange);
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  if (isTablet) {
    return (
      <div className="fixed inset-0 z-[9999] bg-white dark:bg-[#0a0a0a] flex items-center justify-center p-6 text-center font-poppins">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          {/* Brand Logo/Name */}
          <div className="mb-12">
            <span className="text-3xl font-playfair font-bold text-wine-900 dark:text-white tracking-widest">EON.</span>
          </div>

          <div className="bg-wine-50 dark:bg-wine-900/10 p-10 rounded-[3rem] border border-wine-100 dark:border-wine-800/30 shadow-2xl relative overflow-hidden group">
            {/* Decorative background elements */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-wine-200/20 dark:bg-wine-900/20 rounded-full blur-3xl animate-pulse"></div>
            
            <div className="relative z-10">
              <div className="flex justify-center gap-6 mb-8 text-wine-700 dark:text-wine-400">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-wine-sm">
                  <Smartphone size={32} />
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-wine-sm">
                  <Monitor size={32} />
                </div>
              </div>

              <h1 className="text-2xl font-playfair font-bold text-wine-900 dark:text-white mb-4">
                Exclusive Experience
              </h1>
              
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                To maintain our <span className="text-wine-700 dark:text-wine-400 font-bold italic">premium brand elegance</span>, Eon Accessories is optimized specifically for mobile phones and desktop computers.
              </p>

              <div className="flex items-center gap-3 justify-center text-xs font-bold text-wine-600 dark:text-wine-500 uppercase tracking-[0.2em] bg-white dark:bg-gray-800/50 py-3 rounded-xl border border-wine-50 dark:border-wine-900/30">
                <AlertCircle size={14} />
                Switch Device to Continue
              </div>
            </div>
          </div>

          <p className="mt-8 text-sm text-gray-400 dark:text-gray-500 font-medium italic">
            iPads and Tablets are not supported at this time.
          </p>
        </motion.div>
      </div>
    );
  }

  return children;
};

export default DeviceRestriction;
