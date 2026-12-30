import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts, fetchCategories, setFilters, resetProducts } from '../redux/slices/productsSlice'
import { useSearchParams } from 'react-router-dom'
import { Filter } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import ProductCard from '../components/shop/ProductCard'
import ShopFilters from '../components/shop/ShopFilters'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import { backendAssetUrl } from '../services/api'

const Shop = () => {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const { products, isLoading, categories, filters, pagination } = useSelector(state => state.products)

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)
  const [sortBy, setSortBy] = useState('discovery')
  const [maxPrice, setMaxPrice] = useState(20000)

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 12

  // Change page
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber)
  }

  // Scroll to top when page or filters change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [currentPage, filters.category])

  // Sync URL Params to Redux State
  useEffect(() => {
    const categoryFromURL = searchParams.get('category')
    const searchFromURL = searchParams.get('search')
    const featuredFromURL = searchParams.get('featured')
    const featuredValue = featuredFromURL === 'true' ? true : featuredFromURL === 'false' ? false : null

    if (
      categoryFromURL !== filters.category ||
      searchFromURL !== filters.search ||
      featuredValue !== filters.featured
    ) {
      dispatch(setFilters({
        category: categoryFromURL || '',
        search: searchFromURL || '',
        featured: featuredValue
      }))
      setCurrentPage(1)
    }
  }, [searchParams.toString(), dispatch])

  // Fetch products when filters, sort, price, or page changes
  useEffect(() => {
    dispatch(fetchProducts({
      page: currentPage,
      limit: itemsPerPage,
      category: filters.category,
      search: filters.search,
      sort: sortBy,
      max_price: maxPrice,
      featured: filters.featured
    }))
  }, [dispatch, currentPage, sortBy, maxPrice, filters.category, filters.search, filters.featured])

  // Initial load for categories
  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  // Filter handler
  const handleCategoryChange = (cat) => {
    // Update URL param which will trigger the sync useEffect
    if (cat) {
      setSearchParams({ category: cat })
    } else {
      setSearchParams({})
    }
    setCurrentPage(1)
    setIsMobileFiltersOpen(false)
  }

  const handlePriceChange = (price) => {
    setMaxPrice(price)
    setCurrentPage(1)
  }

  const handleSortChange = (sort) => {
    setSortBy(sort)
    setCurrentPage(1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-500">
      <Helmet>
        <title>{filters.category ? `${filters.category} | Eon Accessories` : 'Shop All | Eon Accessories'}</title>
        <meta name="description" content={filters.category ? `Shop our exclusive ${filters.category} collection.` : 'Explore our complete collection of premium jewelry and accessories.'} />
        <meta property="og:title" content={filters.category ? `${filters.category} | Eon Accessories` : 'Shop Collection | Eon Accessories'} />
      </Helmet>
      {/* Hero Section */}
      <div className="bg-wine-900 text-white py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url('${backendAssetUrl('/static/name.jpg')}')` }}></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-playfair font-bold mb-4">Shop Collection</h1>
          <p className="text-lg md:text-xl text-wine-100 max-w-2xl mx-auto font-light">
            Discover our handcrafted accessories designed to elevate your everyday style.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

          {/* Mobile Filter Toggle */}
          <div className="lg:hidden flex justify-between items-center mb-4">
            <button
              onClick={() => setIsMobileFiltersOpen(true)}
              className="flex items-center gap-2 text-gray-900 dark:text-white font-medium border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Filter className="w-5 h-5" />
              Filters
            </button>
            <span className="text-gray-500 dark:text-gray-400 text-sm">
              {products.length} Products
            </span>
          </div>

          {/* Sidebar Filters */}
          <ShopFilters
            categories={categories}
            activeCategory={filters.category}
            onCategoryChange={handleCategoryChange}
            priceRange={maxPrice}
            onPriceChange={handlePriceChange}
            sortBy={sortBy}
            onSortChange={handleSortChange}
            isOpen={isMobileFiltersOpen}
            onClose={() => setIsMobileFiltersOpen(false)}
          />

          {/* Product Grid */}
          <div className="flex-1">
            {/* Desktop Sort & Count */}
            <div className="hidden lg:flex justify-between items-center mb-8">
              <p className="text-gray-500 dark:text-gray-400">
                Showing <span className="font-medium text-gray-900 dark:text-white">{products.length}</span> of <span className="font-medium text-gray-900 dark:text-white">{pagination.total}</span> products
              </p>
            </div>

            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-6 md:gap-x-6 md:gap-y-10">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                      <ProductCardSkeleton key={i} />
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`${currentPage}-${filters.category}-${sortBy}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                >
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-6 md:gap-x-6 md:gap-y-10">
                    {products.length > 0 ? (
                      products.map(product => (
                        <ProductCard key={product.id} product={product} />
                      ))
                    ) : (
                      <div className="col-span-full text-center py-24">
                        <p className="text-xl text-gray-500 dark:text-gray-400 font-playfair">
                          No products found matching your criteria.
                        </p>
                        <button
                          onClick={() => handleCategoryChange('')}
                          className="mt-4 text-wine-700 hover:text-wine-800 font-medium"
                        >
                          Clear all filters
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Pagination Controls */}
                  {pagination.totalPages > 1 && (
                    <div className="flex justify-center items-center mt-16 gap-2">
                      <button
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>

                      <div className="flex gap-2">
                        {Array.from({ length: pagination.totalPages }).map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => paginate(idx + 1)}
                            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${currentPage === idx + 1
                              ? 'bg-wine-700 text-white shadow-wine'
                              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                              }`}
                          >
                            {idx + 1}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === pagination.totalPages}
                        className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Shop
