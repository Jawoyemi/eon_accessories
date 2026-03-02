import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';

const HeroSection = () => {
    // Assuming backend is on localhost:8000 or proxied via /static
    const BACKEND_URL = 'http://localhost:8000';
    const sectionRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start start", "end start"]
    });

    const y = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
    const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);

    return (
        <section ref={sectionRef} className="relative h-[40vh] sm:h-[85vh] bg-white dark:bg-[#0a0a0a] flex flex-row overflow-hidden transition-colors duration-500">
            {/* Left Content Column - Editorial Style */}
            <motion.div
                style={{ y: textY }}
                className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-12 sm:py-0 z-20 relative bg-white dark:bg-[#0a0a0a] transition-colors duration-500"
            >
                {/* Decorative Background Text - Moved truly behind */}
                <div className="absolute left-0 top-0 bottom-0 block overflow-hidden pointer-events-none z-0">
                    <motion.span
                        animate={{ y: [0, -40, 0] }}
                        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                        className="text-orange-900/[0.04] dark:text-white/[0.02] text-[80px] sm:text-[180px] font-black uppercase leading-none select-none inline-block origin-bottom-left transition-colors duration-500"
                        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                    >
                        BOUTIQUE
                    </motion.span>
                </div>

                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="max-w-xl relative z-10"
                >
                    <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-playfair font-black text-gray-900 dark:text-white leading-[0.9] tracking-tighter mb-4 sm:mb-10 relative lg:-mr-32 transition-colors">
                        Your Crown's <br />
                        <span className="italic font-normal text-orange-400">Sanctuary.</span>
                    </h1>

                    <p className="text-[10px] sm:text-base text-gray-600 dark:text-white/50 mb-6 sm:mb-12 max-w-[150px] sm:max-w-sm leading-relaxed font-light transition-colors">
                        Premium bonnets, scrunchies, and essentials handcrafted for your nightly ritual.
                    </p>

                    <motion.div
                        whileHover={{ x: 10 }}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                        className="flex flex-wrap gap-8"
                    >
                        <Link
                            to="/shop"
                            className="group relative flex items-center gap-2 sm:gap-6"
                        >
                            <span className="text-gray-900 dark:text-white text-[8px] sm:text-xs font-bold tracking-[0.3em] uppercase group-hover:text-orange-500 transition-colors">
                                Explore
                            </span>
                            <div className="w-8 h-8 sm:w-16 sm:h-16 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center group-hover:border-orange-500 transition-all group-hover:scale-110 group-hover:bg-gray-50 dark:group-hover:bg-white/5">
                                <motion.svg
                                    className="w-3 h-3 sm:w-5 sm:h-5 text-gray-900 dark:text-white group-hover:text-orange-500 transition-colors"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                </motion.svg>
                            </div>
                        </Link>
                    </motion.div>
                </motion.div>
            </motion.div>

            {/* Right Image Column - The Visual */}
            <div className="flex-1 relative min-h-full overflow-hidden">
                <motion.div
                    style={{ y }}
                    initial={{ scale: 1.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 2.5, ease: "easeOut" }}
                    className="absolute inset-0"
                >
                    <img
                        src={`${BACKEND_URL}/static/edit.jpg`}
                        alt="High Fashion Silk"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-white dark:from-[#0a0a0a] via-transparent to-transparent transition-colors" />
                </motion.div>

                {/* Minimalist Featured Tag */}
                <div className="absolute bottom-8 right-8 sm:bottom-16 sm:right-16 z-20">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1, duration: 1 }}
                        className="flex items-center gap-4 transition-colors duration-500"
                    >
                        <div className="w-10 h-[1px] bg-orange-500/40" />
                        <span className="text-[9px] sm:text-[11px] text-gray-900 dark:text-white font-bold uppercase tracking-[0.6em] transition-colors duration-500">
                            Featured
                        </span>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;


