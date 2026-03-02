import { useState } from 'react'
import { ChevronDown, ChevronUp, Filter, X } from 'lucide-react'

const ShopFilters = ({
    categories,
    activeCategory,
    onCategoryChange,
    priceRange,
    onPriceChange,
    sortBy,
    onSortChange,
    isOpen,
    onClose
}) => {
    const [expandedSections, setExpandedSections] = useState({
        categories: true,
        price: true,
        sort: true
    })

    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }))
    }

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-[90] lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Filter Sidebar */}
            <div className={`
        fixed inset-y-0 left-0 z-[100] w-72 bg-white dark:bg-gray-800 shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:w-64 lg:shadow-none lg:bg-transparent
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
                <div className="h-full overflow-y-auto p-6">
                    <div className="flex items-center justify-between mb-8 lg:hidden">
                        <h2 className="text-xl font-playfair font-bold text-gray-900 dark:text-white">Filters</h2>
                        <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Categories */}
                    <div className="mb-8 border-b border-gray-200 dark:border-gray-700 pb-6">
                        <button
                            onClick={() => toggleSection('categories')}
                            className="flex items-center justify-between w-full mb-4 group"
                        >
                            <h3 className="font-medium text-gray-900 dark:text-white">Categories</h3>
                            {expandedSections.categories ? (
                                <ChevronUp className="w-4 h-4 text-gray-500" />
                            ) : (
                                <ChevronDown className="w-4 h-4 text-gray-500" />
                            )}
                        </button>

                        {expandedSections.categories && (
                            <div className="space-y-3">
                                <button
                                    onClick={() => onCategoryChange('')}
                                    className={`block w-full text-left text-sm transition-colors ${activeCategory === ''
                                        ? 'text-wine-700 dark:text-wine-400 font-semibold'
                                        : 'text-gray-600 dark:text-gray-400 hover:text-wine-700 dark:hover:text-wine-400'
                                        }`}
                                >
                                    All Products
                                </button>
                                {categories.map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => onCategoryChange(cat)}
                                        className={`block w-full text-left text-sm transition-colors ${activeCategory === cat
                                            ? 'text-wine-700 dark:text-wine-400 font-semibold'
                                            : 'text-gray-600 dark:text-gray-400 hover:text-wine-700 dark:hover:text-wine-400'
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Price Range */}
                    <div className="mb-8 border-b border-gray-200 dark:border-gray-700 pb-6">
                        <button
                            onClick={() => toggleSection('price')}
                            className="flex items-center justify-between w-full mb-4"
                        >
                            <h3 className="font-medium text-gray-900 dark:text-white">Price Range</h3>
                            {expandedSections.price ? (
                                <ChevronUp className="w-4 h-4 text-gray-500" />
                            ) : (
                                <ChevronDown className="w-4 h-4 text-gray-500" />
                            )}
                        </button>

                        {expandedSections.price && (
                            <div className="space-y-4 px-1">
                                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                    <span>₦0</span>
                                    <span>₦{Number(priceRange || 20000).toLocaleString()}</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="20000"
                                    step="500"
                                    value={priceRange || 20000}
                                    onChange={(e) => onPriceChange(Number(e.target.value))}
                                    className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-wine-600"
                                />
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => onPriceChange(5000)}
                                        className="flex-1 py-1 text-[10px] border border-gray-100 dark:border-gray-700 rounded hover:bg-wine-50 dark:hover:bg-wine-900/20 transition-colors"
                                    >
                                        Under 5k
                                    </button>
                                    <button
                                        onClick={() => onPriceChange(10000)}
                                        className="flex-1 py-1 text-[10px] border border-gray-100 dark:border-gray-700 rounded hover:bg-wine-50 dark:hover:bg-wine-900/20 transition-colors"
                                    >
                                        Under 10k
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sort By */}
                    <div className="mb-8 border-b border-gray-200 dark:border-gray-700 pb-6">
                        <button
                            onClick={() => toggleSection('sort')}
                            className="flex items-center justify-between w-full mb-4"
                        >
                            <h3 className="font-medium text-gray-900 dark:text-white">Sort By</h3>
                            {expandedSections.sort ? (
                                <ChevronUp className="w-4 h-4 text-gray-500" />
                            ) : (
                                <ChevronDown className="w-4 h-4 text-gray-500" />
                            )}
                        </button>

                        {expandedSections.sort && (
                            <div className="space-y-3">
                                {[
                                    { label: 'Recommended', value: 'discovery' },
                                    { label: 'Newest', value: 'newest' },
                                    { label: 'Price: Low to High', value: 'price_asc' },
                                    { label: 'Price: High to Low', value: 'price_desc' },
                                    { label: 'Name: A-Z', value: 'name_asc' }
                                ].map(option => (
                                    <label key={option.value} className="flex items-center cursor-pointer group">
                                        <input
                                            type="radio"
                                            name="sort"
                                            value={option.value}
                                            checked={sortBy === option.value}
                                            onChange={(e) => onSortChange(e.target.value)}
                                            className="w-4 h-4 text-wine-600 border-gray-300 focus:ring-wine-500"
                                        />
                                        <span className={`ml-3 text-sm ${sortBy === option.value
                                            ? 'text-gray-900 dark:text-white font-medium'
                                            : 'text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-300'
                                            }`}>
                                            {option.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}

export default ShopFilters
