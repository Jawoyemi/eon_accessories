import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const categories = [
    {
        id: 1,
        name: 'Silk Scrunchies',
        slug: 'Scrunchies',
        image: '/images/category_img_1.jpg',
        color: 'bg-orange-50'
    },
    {
        id: 2,
        name: 'Silk Headbands',
        slug: 'Headbands',
        image: '/images/headbands_category.jpg',
        color: 'bg-rose-50'
    },
    {
        id: 3,
        name: 'Silk Pillowcases',
        slug: 'Pillowcases',
        image: '/images/category_img_2.jpg',
        color: 'bg-blue-50'
    },
    {
        id: 4,
        name: 'Silk Bonnets',
        slug: 'Bonnets',
        image: '/images/category_img_3.jpg',
        color: 'bg-amber-50'
    }
];

const CategoryGrid = () => {
    const navigate = useNavigate();

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-12">
            {categories.map((category, idx) => (
                <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    viewport={{ once: true }}
                    className="group cursor-pointer relative"
                    onClick={() => navigate(`/shop?category=${category.slug}`)}
                >
                    {/* Editorial 3:4 Box */}
                    <div className="relative aspect-[3/4] w-full bg-gray-100 dark:bg-[#111111] rounded-xl sm:rounded-2xl overflow-hidden mb-4 sm:mb-8 transition-all duration-500 group-hover:-translate-y-4 shadow-xl dark:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]">
                        <img
                            src={category.image}
                            alt={category.name}
                            className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:blur-sm opacity-90 dark:opacity-80 group-hover:opacity-40"
                        />

                        {/* High-End Reveal Overlay */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 scale-95 group-hover:scale-100 px-4 sm:px-8 text-center bg-black/40 backdrop-blur-sm">
                            <span className="text-orange-400 font-bold tracking-[0.4em] text-[8px] sm:text-[10px] uppercase mb-2 sm:mb-4">Discovery</span>
                            <h4 className="text-white text-xl sm:text-3xl font-playfair mb-4 sm:mb-8">{category.name}</h4>
                            <div className="w-8 sm:w-12 h-[1px] bg-white/20" />
                        </div>

                        {/* Corner Decoration */}
                        <div className="absolute top-4 left-4 sm:top-6 sm:left-6 w-6 h-6 sm:w-8 sm:h-8 border-t border-l border-black/5 dark:border-white/10 group-hover:border-orange-500/50 transition-colors duration-500" />
                    </div>

                    {/* Simple minimalist tag outside */}
                    <div className="flex justify-between items-center px-1 sm:px-2">
                        <span className="text-[9px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-gray-400 dark:text-white/40 group-hover:text-orange-500 transition-colors duration-500">
                            {category.name}
                        </span>
                        <div className="w-4 sm:w-6 h-[1px] bg-gray-200 dark:bg-white/10 transition-colors duration-500" />
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default CategoryGrid;

