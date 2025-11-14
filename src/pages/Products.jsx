import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { fetchProducts } from '../store/slices/productSlice'
import ProductCard from '../components/ProductCard'
import ProductFilter from '../components/ProductFilter'
import Spinner from '../components/Spinner'
import { motion } from 'framer-motion'
import { useProductSearch, getMakeupBrands } from '../hooks/useMakeupProducts'

export default function Products() {
  const dispatch = useDispatch()
  const { items: products, status } = useSelector((s) => s.products)
  const [searchParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    brand: '',
    rating: '',
    sortBy: 'createdAt',
    order: 'desc'
  })

  const category = searchParams.get('category')
  const { results: searchResults, loading: searchLoading } = useProductSearch(q, {
    ...filters,
    category
  })

  useEffect(() => {
    if (!q) {
      // Fetch all products if no search query
      let query = ''
      const params = []
      
      if (category) params.push(`category=${encodeURIComponent(category)}`)
      if (params.length > 0) query = `?${params.join('&')}`
      
      dispatch(fetchProducts(query))
    }
  }, [dispatch, q, category])

  const displayProducts = q ? searchResults : products
  const isLoading = q ? searchLoading : (status === 'loading' && products.length === 0)

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner />
      </div>
    )
  }

  const brands = getMakeupBrands()

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {category ? `${category} Products` : 'All Products'}
          </h1>
          <p className="text-gray-600">
            Showing {displayProducts.length} {displayProducts.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        <div className="flex gap-6">
          {/* Filters Sidebar - Desktop */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 space-y-6">
              {/* Price Filter */}
              <div className="bg-white rounded-lg shadow p-4">
                <h3 className="font-bold mb-4">Price Range</h3>
                <div className="space-y-3">
                  <input
                    type="number"
                    placeholder="Min Price"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-pink-500"
                  />
                  <input
                    type="number"
                    placeholder="Max Price"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>

              {/* Brand Filter */}
              <div className="bg-white rounded-lg shadow p-4">
                <h3 className="font-bold mb-4">Brand</h3>
                <select
                  value={filters.brand}
                  onChange={(e) => setFilters({ ...filters, brand: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-pink-500"
                >
                  <option value="">All Brands</option>
                  {brands.map(brand => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
              </div>

              {/* Rating Filter */}
              <div className="bg-white rounded-lg shadow p-4">
                <h3 className="font-bold mb-4">Rating</h3>
                <select
                  value={filters.rating}
                  onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-pink-500"
                >
                  <option value="">All Ratings</option>
                  <option value="4">4★ & above</option>
                  <option value="3">3★ & above</option>
                  <option value="2">2★ & above</option>
                </select>
              </div>

              {/* Sort By */}
              <div className="bg-white rounded-lg shadow p-4">
                <h3 className="font-bold mb-4">Sort By</h3>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-pink-500"
                >
                  <option value="createdAt">Newest First</option>
                  <option value="price">Price: Low to High</option>
                  <option value="-price">Price: High to Low</option>
                  <option value="-rating">Rating: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Search & Filter Toggle - Mobile */}
            <div className="flex items-center gap-4 mb-6">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="flex-1 border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="Search products..."
              />
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden bg-pink-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-pink-700"
              >
                Filters
              </button>
            </div>

            {/* Mobile Filters */}
            {showFilters && (
              <div className="lg:hidden mb-6 bg-white rounded-lg shadow-lg p-4">
                <ProductFilter />
              </div>
            )}

            {/* Products Grid */}
            {displayProducts.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Products Found</h3>
                <p className="text-gray-600">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {displayProducts.map((p) => (
                  <ProductCard key={p._id} p={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
