import { motion } from 'framer-motion'

const Skeleton = ({ className }) => {
    return (
        <div className={`overflow-hidden bg-gray-200 dark:bg-gray-800 relative rounded-md ${className}`}>
            <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent"
                animate={{
                    x: ['-100%', '100%']
                }}
                transition={{
                    repeat: Infinity,
                    duration: 1.5,
                    ease: 'linear'
                }}
            />
        </div>
    )
}

export const ProductCardSkeleton = () => {
    return (
        <div className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 p-2">
            <Skeleton className="aspect-[3/4] w-full rounded-lg mb-4" />
            <div className="p-2 space-y-3">
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-5 w-3/4" />
                <div className="flex gap-2">
                    <Skeleton className="h-6 w-12 rounded-full" />
                    <Skeleton className="h-6 w-12 rounded-full" />
                </div>
                <div className="flex justify-between items-center pt-2">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                </div>
            </div>
        </div>
    )
}

export default Skeleton
