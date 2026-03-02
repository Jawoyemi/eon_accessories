import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isCartOpen: false,
    isWishlistOpen: false,
    isMobileMenuOpen: false,
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        toggleCart: (state) => {
            state.isCartOpen = !state.isCartOpen;
        },
        setCartOpen: (state, action) => {
            state.isCartOpen = action.payload;
        },
        toggleWishlist: (state) => {
            state.isWishlistOpen = !state.isWishlistOpen;
        },
        setWishlistOpen: (state, action) => {
            state.isWishlistOpen = action.payload;
        },
        toggleMobileMenu: (state) => {
            state.isMobileMenuOpen = !state.isMobileMenuOpen;
        },
        setMobileMenuOpen: (state, action) => {
            state.isMobileMenuOpen = action.payload;
        },
        closeAll: (state) => {
            state.isCartOpen = false;
            state.isWishlistOpen = false;
            state.isMobileMenuOpen = false;
        }
    },
});

export const {
    toggleCart, setCartOpen,
    toggleWishlist, setWishlistOpen,
    toggleMobileMenu, setMobileMenuOpen,
    closeAll
} = uiSlice.actions;

export default uiSlice.reducer;
