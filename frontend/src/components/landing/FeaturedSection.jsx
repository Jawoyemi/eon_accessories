import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import FeaturedProductCard from './FeaturedProductCard';

const FeaturedSection = ({ products }) => {
    if (!Array.isArray(products) || products.length === 0) return null;

    return (
        <section className="py-24 bg-gray-50 dark:bg-[#0d0d0d] overflow-hidden border-y border-gray-100 dark:border-white/5 transition-colors duration-500">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-center md:items-end justify-between mb-16 gap-8 text-center md:text-left font-poppins transition-colors duration-500">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="max-w-xl"
                    >
                        <span className="text-orange-500 font-bold tracking-[0.4em] text-[10px] uppercase mb-4 block transition-colors duration-500">
                            Curated Selection
                        </span>
                        <h2 className="text-3xl md:text-5xl font-playfair font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-500">
                            Featured Essentials
                        </h2>
                        <p className="text-gray-500 dark:text-white/40 text-sm font-light transition-colors duration-500 max-w-xs md:max-w-none">
                            Handpicked pieces from our latest collection, crafted for those who never compromise on quality.
                        </p>
                    </motion.div>

                    <Link
                        to="/shop"
                        className="group flex flex-col items-center md:items-end gap-3"
                    >
                        <span className="text-orange-500 text-[10px] font-bold tracking-[0.3em] uppercase transition-all mb-2">
                            Explore Catalog
                        </span>
                        <div className="w-12 h-[1px] bg-orange-500/40 group-hover:bg-orange-500 group-hover:w-20 transition-all" />
                    </Link>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
                    {products.map((product, idx) => (
                        <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            viewport={{ once: true }}
                        >
                            <FeaturedProductCard product={product} />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FeaturedSection;
