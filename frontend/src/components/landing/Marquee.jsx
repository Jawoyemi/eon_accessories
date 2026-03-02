import { motion } from 'framer-motion';

const Marquee = () => {
    const brands = [
        "PRESERVING STYLE",
        "PREMIUM BONNETS",
        "ARTISAN SCRUNCHIES",
        "SLEEP PROTECTION",
        "EON ESSENTIALS",
    ];

    return (
        <div className="bg-white dark:bg-black py-4 overflow-hidden border-y border-gray-100 dark:border-white/5 transition-colors duration-500">
            <div className="relative flex">
                <motion.div
                    animate={{ x: [0, -1000] }}
                    transition={{
                        x: {
                            repeat: Infinity,
                            repeatType: "loop",
                            duration: 40,
                            ease: "linear",
                        },
                    }}
                    className="flex whitespace-nowrap"
                >
                    {[...brands, ...brands, ...brands, ...brands].map((brand, idx) => (
                        <span
                            key={idx}
                            className="mx-16 text-orange-500/80 text-[10px] font-bold tracking-[0.5em] flex items-center transition-colors duration-500"
                        >
                            {brand}
                            <span className="mx-12 opacity-30 text-gray-400 dark:text-white">•</span>
                        </span>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

export default Marquee;
