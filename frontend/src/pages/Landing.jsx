import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import HeroSection from '../components/landing/HeroSection';
import Marquee from '../components/landing/Marquee';
import FeaturedSection from '../components/landing/FeaturedSection';
import CategoryGrid from '../components/shop/CategoryGrid';
import ReviewCarousel from '../components/shop/ReviewCarousel';
import api, { BACKEND_URL } from '../services/api';

const Landing = () => {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!BACKEND_URL) {
            setLoading(false);
            return;
        }

        const fetchFeaturedProducts = async () => {
            try {
                const response = await api.get('/products/', { 
                    params: { limit: 4, featured: true } 
                });
                console.log('Featured products response:', response.data);
                const data = response.data;
                const products = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.products)
                        ? data.products
                        : [];
                setFeaturedProducts(products);
            } catch (error) {
                console.error('Error fetching featured products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchFeaturedProducts();
    }, []);

    return (
        <div className="min-h-screen bg-white dark:bg-[#0a0a0a] transition-colors duration-500">
            {/* Hero Section */}
            <HeroSection />

            {/* Marquee */}
            <Marquee />

            {/* Category Grid Section */}
            <section className="py-24 bg-white dark:bg-[#0a0a0a] transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <span className="text-orange-500 font-bold tracking-[0.4em] text-[10px] uppercase mb-4 block">
                            Browse By Category
                        </span>
                        <h2 className="text-3xl md:text-5xl font-playfair font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-500">
                            Shop Collections
                        </h2>
                        <p className="text-gray-500 dark:text-white/40 text-sm font-light max-w-md mx-auto transition-colors duration-500">
                            Explore our curated categories of premium silk accessories designed for your lifestyle.
                        </p>
                    </motion.div>

                    <CategoryGrid />
                </div>
            </section>

            {/* Featured Products Section */}
            {!loading && featuredProducts.length > 0 && (
                <FeaturedSection products={featuredProducts} />
            )}

            {/* Customer Reviews Section */}
            <section className="py-24 bg-gray-50 dark:bg-[#0d0d0d] transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <span className="text-orange-500 font-bold tracking-[0.4em] text-[10px] uppercase mb-4 block">
                            Testimonials
                        </span>
                        <h2 className="text-3xl md:text-5xl font-playfair font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-500">
                            What Our Clients Say
                        </h2>
                        <p className="text-gray-500 dark:text-white/40 text-sm font-light max-w-md mx-auto transition-colors duration-500">
                            Hear from those who've experienced the Eon difference.
                        </p>
                    </motion.div>

                    <ReviewCarousel />
                </div>
            </section>
        </div>
    );
};

export default Landing;
