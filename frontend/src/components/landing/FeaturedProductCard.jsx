import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import StarRating from '../ui/StarRating';
import { backendAssetUrl } from '../../services/api';

const FeaturedProductCard = ({ product }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      viewport={{ once: true }}
      className="group"
    >
      <Link to={`/product/${product.id}`} className="block">
        {/* Minimalist Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden bg-transparent mb-6">
          <motion.img
            src={backendAssetUrl(product.image_url)}
            alt={product.name}
            className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
          />
          {/* Subtle Price Tag Overlay */}
          <div className="absolute bottom-4 left-4">
            <div className="bg-black/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0">
              <span className="text-white text-[10px] font-bold tracking-widest">
                {product.variants?.length ? `From ₦${Math.min(...product.variants.map(v => v.price)).toLocaleString()}` : `₦${product.price?.toLocaleString()}`}
              </span>
            </div>
          </div>
        </div>

        {/* High-Density Info Tag */}
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="w-4 h-[1px] bg-orange-500/50 group-hover:w-8 transition-all" />
            <span className="text-[9px] font-bold tracking-[0.4em] uppercase text-orange-500">Fine Essential</span>
          </div>
          <h3 className="text-base font-medium tracking-tight text-gray-900 dark:text-white group-hover:text-orange-400 transition-colors duration-500">
            {product.name}
          </h3>
          
          {/* Added Star Rating */}
          <div className="flex items-center gap-2 py-1">
            <StarRating rating={product.average_rating || 0} size={12} />
            {product.review_count > 0 && (
              <span className="text-[10px] text-gray-400">({product.review_count})</span>
            )}
          </div>

          <div className="flex justify-between items-end pt-2">
            {product.variants && product.variants.length > 0 ? (
              <div className="flex flex-col gap-1">
                {product.variants.map((v, i) => (
                  <span
                    key={v.id || i}
                    className={`text-[10px] uppercase tracking-widest transition-colors duration-500 ${v.size === "Adult" || v.size === "Large"
                      ? "text-gray-900 dark:text-white font-medium"
                      : "text-gray-400 dark:text-white/40"
                      }`}
                  >
                    {v.size}: ₦{v.price?.toLocaleString()}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-gray-500 dark:text-white/60 text-xs font-light transition-colors duration-500">
                ₦{product.price?.toLocaleString()}
              </span>
            )}
            {!product.variants?.length && (
              <span className="text-[10px] font-light text-gray-400 dark:text-white/30 uppercase tracking-widest transition-colors duration-500">Selection</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default FeaturedProductCard;

