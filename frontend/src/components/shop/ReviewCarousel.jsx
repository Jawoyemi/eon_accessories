import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { API_BASE, BACKEND_URL } from '../../services/api';

const ReviewCarousel = () => {
    const [reviews, setReviews] = useState([]);
    const [index, setIndex] = useState(0);
    const [direction, setDirection] = useState(0);

    useEffect(() => {
        if (!BACKEND_URL) return;

        let cancelled = false;
        axios.get(`${API_BASE}/reviews/`)
            .then(res => {
                const data = res.data;
                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.reviews)
                        ? data.reviews
                        : [];
                if (!cancelled) setReviews(list);
            })
            .catch(() => {
                if (!cancelled) setReviews([]);
            });

        return () => { cancelled = true; };
    }, []);

    const paginate = (newDirection) => {
        setDirection(newDirection);
        setIndex((prevIndex) => (prevIndex + newDirection + reviews.length) % reviews.length);
    };

    useEffect(() => {
        if (reviews.length <= 1) return;
        
        const timer = setInterval(() => {
            paginate(1);
        }, 5000);
        
        return () => clearInterval(timer);
    }, [reviews.length, index]);

    if (reviews.length === 0) {
        return (
            <div className="relative max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-[2.5rem] p-12 text-center border border-gray-100 dark:border-gray-700">
                <p className="text-gray-400 font-medium">Be the first to share your experience.</p>
            </div>
        );
    }

    const currentReview = reviews[index];

    return (
        <div className="relative max-w-4xl mx-auto">
            {/* Background Decorative Quote */}
            <Quote className="absolute -top-10 -left-10 w-32 h-32 text-gray-100 dark:text-gray-800 -z-0 transition-colors duration-500" />

            <div className="relative bg-white dark:bg-[#111111] rounded-[3rem] p-8 md:p-16 shadow-2xl shadow-black/5 border border-gray-100 dark:border-white/5 overflow-hidden transition-colors duration-500">
                <AnimatePresence initial={false} custom={direction} mode="wait">
                    <motion.div
                        key={index}
                        custom={direction}
                        initial={{ opacity: 0, x: direction > 0 ? 100 : -100, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, x: direction > 0 ? -100 : 100, filter: 'blur(10px)' }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-col items-center text-center relative z-10"
                    >
                        <div className="flex gap-1 mb-8">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    className={`w-5 h-5 transition-colors duration-500 ${i < currentReview.rating ? 'text-orange-400 fill-orange-400' : 'text-gray-200 dark:text-gray-700'}`}
                                />
                            ))}
                        </div>

                        <blockquote className="text-2xl md:text-3xl font-playfair font-bold text-gray-900 dark:text-white leading-relaxed mb-10 italic transition-colors duration-500">
                            &ldquo;{currentReview.comment}&rdquo;
                        </blockquote>

                        <div className="flex flex-col items-center">
                            <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold mb-3">
                                {currentReview.user_name?.[0] || 'U'}
                            </div>
                            <span className="text-sm font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                                {currentReview.user_name}
                            </span>
                            <span className="text-[10px] font-bold text-orange-400 mt-1 uppercase tracking-[0.2em]">Verified Purchase</span>
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Navigation Controls */}
                <div className="absolute top-1/2 -translate-y-1/2 left-4 right-4 flex justify-between pointer-events-none">
                    <button
                        onClick={() => paginate(-1)}
                        className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-900 text-gray-400 hover:text-orange-500 hover:bg-white dark:hover:bg-gray-700 transition-all shadow-sm pointer-events-auto"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => paginate(1)}
                        className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-900 text-gray-400 hover:text-orange-500 hover:bg-white dark:hover:bg-gray-700 transition-all shadow-sm pointer-events-auto"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Pagination Indicators */}
            <div className="flex justify-center gap-2 mt-12">
                {reviews.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => {
                            setDirection(i > index ? 1 : -1);
                            setIndex(i);
                        }}
                        className={`h-1.5 transition-all duration-500 rounded-full ${i === index ? 'w-12 bg-orange-500' : 'w-2 bg-gray-200 dark:bg-gray-700'}`}
                    />
                ))}
            </div>
        </div>
    );
};

export default ReviewCarousel;
