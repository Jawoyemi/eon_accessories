import { motion } from 'framer-motion'

const SalesChart = ({ data }) => {
    if (!data || data.length === 0) return null

    const maxRevenue = Math.max(...data.map(d => d.revenue), 1000)

    return (
        <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/50 mb-8">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h3 className="text-xl font-playfair font-bold text-wine-950 dark:text-white">Revenue Growth</h3>
                    <p className="text-sm text-gray-400">Last 7 days performance</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-wine-600"></span>
                        <span className="text-xs text-gray-500">Sales</span>
                    </div>
                </div>
            </div>

            <div className="relative h-64 flex items-end gap-4 px-2">
                {/* Grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                    {[0, 1, 2, 3].map(i => (
                        <div key={i} className="w-full border-t border-gray-50 dark:border-gray-700/30 h-0"></div>
                    ))}
                </div>

                {/* Bars */}
                {data.map((day, idx) => {
                    const height = (day.revenue / maxRevenue) * 100
                    return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-3 group relative h-full justify-end">
                            {/* Tooltip */}
                            <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-wine-900 text-white text-[10px] py-1 px-2 rounded-lg whitespace-nowrap z-10 font-bold">
                                ₦{day.revenue.toLocaleString()}
                            </div>

                            <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${Math.max(height, 5)}%` }}
                                transition={{ delay: idx * 0.1, duration: 1, ease: "easeOut" }}
                                className={`w-full max-w-[40px] rounded-t-xl transition-colors ${idx === data.length - 1
                                        ? 'bg-wine-600 shadow-wine-lg shadow-wine/40'
                                        : 'bg-wine-100 dark:bg-wine-900/30 group-hover:bg-wine-200 dark:group-hover:bg-wine-800/50'
                                    }`}
                            />
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${idx === data.length - 1 ? 'text-wine-700' : 'text-gray-400'
                                }`}>
                                {day.date}
                            </span>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default SalesChart
