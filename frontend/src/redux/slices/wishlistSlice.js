import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { wishlistAPI } from '../../services/api'
import toast from 'react-hot-toast'

// Async thunks
export const fetchWishlist = createAsyncThunk(
  'wishlist/fetchWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const response = await wishlistAPI.getWishlist()
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch wishlist')
    }
  }
)

export const addToWishlist = createAsyncThunk(
  'wishlist/addToWishlist',
  async (productId, { dispatch, rejectWithValue }) => {
    try {
      const response = await wishlistAPI.addToWishlist({ product_id: productId })
      toast.success('Added to wishlist!')

      // Refresh wishlist to update icon
      dispatch(fetchWishlist())

      return response.data
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error('Already in wishlist')
      } else {
        toast.error('Failed to add to wishlist')
      }
      return rejectWithValue(error.response?.data?.detail || 'Failed to add to wishlist')
    }
  }
)

export const removeFromWishlist = createAsyncThunk(
  'wishlist/removeFromWishlist',
  async (productId, { rejectWithValue }) => {
    try {
      await wishlistAPI.removeFromWishlist(productId)
      toast.success('Removed from wishlist')
      return productId
    } catch (error) {
      toast.error('Failed to remove from wishlist')
      return rejectWithValue(error.response?.data?.detail || 'Failed to remove from wishlist')
    }
  }
)

export const checkWishlistStatus = createAsyncThunk(
  'wishlist/checkStatus',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await wishlistAPI.checkWishlistStatus(productId)
      return { productId, inWishlist: response.data.in_wishlist }
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to check wishlist status')
    }
  }
)

const initialState = {
  items: [],
  totalItems: 0,
  wishlistStatus: {}, // productId -> boolean mapping
  isLoading: false,
  error: null,
}

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch wishlist
      .addCase(fetchWishlist.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.isLoading = false
        state.items = action.payload.items
        state.totalItems = action.payload.total_items
        state.error = null
        // Update wishlist status mapping
        state.wishlistStatus = {}
        action.payload.items.forEach(item => {
          state.wishlistStatus[item.product_id] = true
        })
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Add to wishlist
      .addCase(addToWishlist.fulfilled, (state, action) => {
        state.wishlistStatus[action.payload.product_id] = true
      })
      // Remove from wishlist
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.product_id !== action.payload)
        state.totalItems = state.items.length
        state.wishlistStatus[action.payload] = false
      })
      // Check wishlist status
      .addCase(checkWishlistStatus.fulfilled, (state, action) => {
        state.wishlistStatus[action.payload.productId] = action.payload.inWishlist
      })
  },
})

export const { clearError } = wishlistSlice.actions
export default wishlistSlice.reducer