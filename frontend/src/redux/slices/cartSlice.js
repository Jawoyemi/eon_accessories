import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { cartAPI } from '../../services/api'
import toast from 'react-hot-toast'

// Async thunks
export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await cartAPI.getCart()
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch cart')
    }
  }
)

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity = 1, variantId = null }, { dispatch, rejectWithValue }) => {
    try {
      const payload = { product_id: productId, quantity }
      if (variantId) payload.variant_id = variantId

      const response = await cartAPI.addToCart(payload)
      toast.success('Added to cart!')

      // Refresh cart to update icon
      dispatch(fetchCart())

      return response.data
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add to cart')
      return rejectWithValue(error.response?.data?.detail || 'Failed to add to cart')
    }
  }
)

export const updateCartItem = createAsyncThunk(
  'cart/updateItem',
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      const response = await cartAPI.updateCartItem(itemId, { quantity })
      return response.data
    } catch (error) {
      toast.error('Failed to update cart item')
      return rejectWithValue(error.response?.data?.detail || 'Failed to update cart item')
    }
  }
)

export const removeFromCart = createAsyncThunk(
  'cart/removeItem',
  async (itemId, { rejectWithValue }) => {
    try {
      await cartAPI.removeFromCart(itemId)
      toast.success('Item removed from cart')
      return itemId
    } catch (error) {
      toast.error('Failed to remove item')
      return rejectWithValue(error.response?.data?.detail || 'Failed to remove item')
    }
  }
)

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      await cartAPI.clearCart()
      toast.success('Cart cleared')
      return null
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to clear cart')
    }
  }
)

const initialState = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  isLoading: false,
  error: null,
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch cart
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false
        state.items = action.payload.items
        state.totalItems = action.payload.total_items
        state.subtotal = action.payload.subtotal
        state.error = null
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Add to cart
      .addCase(addToCart.pending, (state) => {
        state.isLoading = true
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.isLoading = false
        // Refresh cart after adding
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Update cart item
      .addCase(updateCartItem.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
          state.totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0)
          state.subtotal = state.items.reduce((sum, item) => sum + (item.quantity * item.product.price), 0)
        }
      })
      // Remove from cart
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload)
        state.totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0)
        state.subtotal = state.items.reduce((sum, item) => sum + (item.quantity * item.product.price), 0)
      })
      // Clear cart
      .addCase(clearCart.fulfilled, (state) => {
        state.items = []
        state.totalItems = 0
        state.subtotal = 0
      })
  },
})

export const { clearError } = cartSlice.actions
export default cartSlice.reducer