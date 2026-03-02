import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { productsAPI } from '../../services/api'

// Async thunks
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ page = 1, limit = 12, category, search, featured, sort = 'newest' } = {}, { rejectWithValue }) => {
    try {
      const response = await productsAPI.getProducts({ page, limit, category, search, featured, sort })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch products')
    }
  }
)

export const fetchProduct = createAsyncThunk(
  'products/fetchProduct',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await productsAPI.getProduct(productId)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch product')
    }
  }
)

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await productsAPI.getCategories()
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch categories')
    }
  }
)

const initialState = {
  products: [],
  currentProduct: null,
  categories: [],
  featuredProducts: [],
  isLoading: false,
  isProductLoading: false,
  error: null,
  filters: {
    category: '',
    search: '',
    featured: null,
  },
  pagination: {
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  },
}

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null
    },
    resetProducts: (state) => {
      state.products = []
      state.pagination.page = 1
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch products
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false
        state.products = action.payload.products
        state.pagination = {
          total: action.payload.total,
          page: action.payload.page,
          limit: action.payload.limit,
          totalPages: action.payload.pages,
        }
        state.error = null
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Fetch single product
      .addCase(fetchProduct.pending, (state) => {
        state.isProductLoading = true
      })
      .addCase(fetchProduct.fulfilled, (state, action) => {
        state.isProductLoading = false
        state.currentProduct = action.payload
        state.error = null
      })
      .addCase(fetchProduct.rejected, (state, action) => {
        state.isProductLoading = false
        state.error = action.payload
      })
      // Fetch categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload
      })
  },
})

export const { clearError, setFilters, clearCurrentProduct, resetProducts } = productsSlice.actions
export default productsSlice.reducer