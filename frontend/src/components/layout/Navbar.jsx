import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Heart, ShoppingCart, User, Search, Menu, X, LogOut, Moon, Sun, ShieldCheck } from 'lucide-react';
import { logout } from '../../redux/slices/authSlice';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { setCartOpen, setWishlistOpen, setMobileMenuOpen } from '../../redux/slices/uiSlice';
import { useCartAnimation } from '../../context/CartAnimationContext';
import CartDrawer from './CartDrawer';
import WishlistDrawer from './WishlistDrawer';

const Navbar = () => {
  const { cartIconRef } = useCartAnimation();
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode, toggleTheme } = useTheme();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { totalItems: cartItems } = useSelector((state) => state.cart);
  const { totalItems: wishlistItems } = useSelector((state) => state.wishlist);
  const { isCartOpen, isWishlistOpen, isMobileMenuOpen } = useSelector((state) => state.ui);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    dispatch(setMobileMenuOpen(false));
  }, [location, dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('');
      dispatch(setMobileMenuOpen(false));
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const isLanding = location.pathname === '/';

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed w-full z-50 transition-all duration-500 ${scrolled || !isLanding || isMobileMenuOpen
          ? isDarkMode
            ? 'bg-black/95 backdrop-blur-md py-2 border-b border-white/5'
            : 'bg-white/95 backdrop-blur-md py-2 border-b border-gray-100'
          : 'bg-transparent py-4'
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex justify-between items-center h-14">
            {/* Logo */}
            <Link to="/" className="flex items-center group">
              <span className={`text-xl md:text-2xl font-playfair font-bold tracking-tight transition-colors duration-500 ${(!scrolled && isLanding && isDarkMode) ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                Eon<span className="text-orange-400">.</span>
              </span>
            </Link>

            {/* Desktop Navigation - Absolute Centered */}
            <div className="hidden lg:flex items-center space-x-14 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              {[
                { name: 'Home', path: '/' },
                { name: 'Shop', path: '/shop' },
              ].map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`relative text-[12px] font-bold tracking-[0.4em] uppercase transition-all duration-500 group ${(!scrolled && isLanding && isDarkMode) ? 'text-white' : 'text-gray-900 dark:text-white'} hover:text-orange-400`}
                >
                  {link.name}
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-orange-400 transition-all duration-300 group-hover:w-full" />
                </Link>
              ))}
              {user?.is_admin && (
                <Link
                  to="/admin"
                  className={`relative text-[12px] font-bold tracking-[0.4em] uppercase transition-all duration-500 group ${(!scrolled && isLanding && isDarkMode) ? 'text-white' : 'text-gray-900 dark:text-white'} hover:text-orange-400 text-orange-500`}
                >
                  Admin
                  <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-orange-500 transition-all duration-300 group-hover:w-full" />
                </Link>
              )}
            </div>

            {/* Right Side Icons */}
            <div className="flex items-center space-x-5 lg:space-x-8">
              {/* Search - Sophisticated Input */}
              {isAuthenticated && (
                <form onSubmit={handleSearch} className="hidden xl:block relative group">
                  <input
                    type="text"
                    placeholder="DISCOVER..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-32 xl:w-40 pl-0 pr-4 py-1 text-[10px] tracking-widest border-b bg-transparent transition-all duration-500 uppercase focus:outline-none focus:border-orange-400 placeholder-opacity-40 ${(!scrolled && isLanding && isDarkMode) ? 'border-white/20 text-white placeholder-white' : 'border-gray-200 dark:border-white/20 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white'}`}
                  />
                  <Search className={`absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 transition-colors group-hover:text-orange-400 ${(!scrolled && isLanding && isDarkMode) ? 'text-white/50' : 'text-gray-400 dark:text-white/50'}`} />
                </form>
              )}

              <div className={`flex items-center space-x-4 lg:space-x-6 transition-colors duration-500 ${(!scrolled && isLanding && isDarkMode) ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                <button
                  onClick={toggleTheme}
                  className="hover:text-orange-400 transition-all duration-300 transform hover:scale-110"
                  aria-label="Toggle theme"
                >
                  {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>

                {isAuthenticated ? (
                  <div className="flex items-center space-x-4 lg:space-x-6">
                    <button
                      onClick={() => dispatch(setWishlistOpen(true))}
                      className="relative hover:text-orange-400 transition-all transform hover:scale-110"
                    >
                      <Heart className="w-5 h-5" />
                      {wishlistItems > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-orange-500 text-white text-[9px] flex items-center justify-center rounded-full font-bold border-2 border-black">
                          {wishlistItems}
                        </span>
                      )}
                    </button>

                    <button
                      ref={cartIconRef}
                      onClick={() => dispatch(setCartOpen(true))}
                      className="relative hover:text-orange-400 transition-all transform hover:scale-110"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      {cartItems > 0 && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-orange-500 text-white text-[9px] flex items-center justify-center rounded-full font-bold border-2 border-black"
                        >
                          {cartItems}
                        </motion.span>
                      )}
                    </button>

                    {user?.is_admin && (
                      <button
                        className="flex items-center hover:text-orange-500 transition-all transform hover:scale-110"
                        onClick={() => navigate('/admin')}
                        title="Admin Dashboard"
                      >
                        <ShieldCheck className="w-5 h-5 text-orange-500" strokeWidth={2.5} />
                      </button>
                    )}

                    <button
                      className="flex items-center hover:text-orange-400 transition-all transform hover:scale-110"
                      onClick={() => navigate('/profile')}
                    >
                      <User className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <div className="hidden md:flex items-center space-x-8">
                    <Link to="/login" className={`text-[11px] font-bold hover:text-orange-400 transition-all uppercase tracking-[0.2em] ${(!scrolled && isLanding && isDarkMode) ? 'text-white' : 'text-gray-900 dark:text-white'}`}>Sign In</Link>
                    <Link to="/signup" className="px-7 py-2.5 bg-orange-500 text-white text-[11px] font-bold rounded-full hover:bg-gray-900 dark:hover:bg-white dark:hover:text-black transition-all duration-500 uppercase tracking-[0.2em] shadow-lg shadow-orange-500/20">Sign Up</Link>
                  </div>
                )}

                <button
                  onClick={() => dispatch(setMobileMenuOpen(!isMobileMenuOpen))}
                  className={`lg:hidden p-2 -mr-2 transition-colors duration-500 ${isDarkMode ? 'text-white' : 'text-gray-900'} hover:text-orange-400`}
                >
                  {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`lg:hidden backdrop-blur-2xl border-t transition-colors duration-500 ${isDarkMode
                ? 'bg-black/98 border-white/5'
                : 'bg-white border-gray-100'
                }`}
            >
              <div className="px-6 py-10 space-y-8">
                {isAuthenticated && (
                  <form onSubmit={handleSearch} className="relative">
                    <input
                      type="text"
                      placeholder="SEARCH..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-0 pr-4 py-2 bg-transparent border-b border-gray-200 dark:border-white/10 text-sm tracking-widest text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/20 focus:outline-none focus:border-orange-400 transition-all font-poppins"
                    />
                    <Search className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-white/20" />
                  </form>
                )}

                <div className="flex flex-col space-y-1">
                  {[
                    { name: 'Home', path: '/' },
                    { name: 'Shop', path: '/shop' },
                  ].map((link) => (
                    <Link
                      key={link.name}
                      to={link.path}
                      className={`py-3 text-[13px] font-bold transition-colors tracking-[0.4em] uppercase font-poppins border-b last:border-0 ${isDarkMode
                        ? 'text-white border-white/5 hover:text-orange-400'
                        : 'text-gray-900 border-gray-100/50 hover:text-orange-400'
                        }`}
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>

                {!isAuthenticated ? (
                  <div className={`flex flex-col gap-4 pt-8 border-t ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
                    <Link to="/login" className={`w-full text-center py-4 rounded-xl border text-[10px] font-bold uppercase tracking-[0.3em] ${isDarkMode ? 'border-white/10 text-white' : 'border-gray-200 text-gray-900'}`}>Sign In</Link>
                    <Link to="/signup" className="w-full text-center py-4 rounded-xl bg-orange-500 text-white text-[10px] font-bold uppercase tracking-[0.3em] shadow-lg shadow-orange-500/20">Join Now</Link>
                  </div>
                ) : (
                  <div className={`grid ${user?.is_admin ? 'grid-cols-3' : 'grid-cols-2'} gap-4 pt-8 border-t ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
                    <button onClick={() => { navigate('/profile'); dispatch(setMobileMenuOpen(false)); }} className={`flex flex-col items-center justify-center p-6 rounded-2xl transition-colors ${isDarkMode ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-gray-50 text-gray-900 hover:bg-gray-100'}`}>
                      <User className="w-6 h-6 mb-2 text-orange-400" />
                      <span className="text-[9px] font-bold tracking-widest uppercase">Profile</span>
                    </button>
                    {user?.is_admin && (
                      <button onClick={() => { navigate('/admin'); dispatch(setMobileMenuOpen(false)); }} className={`flex flex-col items-center justify-center p-6 rounded-2xl transition-colors ${isDarkMode ? 'bg-orange-500/10 text-orange-500 hover:bg-orange-500/20' : 'bg-orange-50 text-orange-600 hover:bg-orange-100'}`}>
                        <ShieldCheck className="w-6 h-6 mb-2" strokeWidth={2.5} />
                        <span className="text-[9px] font-bold tracking-widest uppercase">Admin Panel</span>
                      </button>
                    )}
                    <button onClick={() => { dispatch(setCartOpen(true)); dispatch(setMobileMenuOpen(false)); }} className={`flex flex-col items-center justify-center p-6 rounded-2xl transition-colors ${isDarkMode ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-gray-50 text-gray-900 hover:bg-gray-100'}`}>
                      <ShoppingCart className="w-6 h-6 mb-2 text-orange-400" />
                      <span className="text-[9px] font-bold tracking-widest uppercase">Cart</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
      <CartDrawer isOpen={isCartOpen} onClose={() => dispatch(setCartOpen(false))} />
      <WishlistDrawer isOpen={isWishlistOpen} onClose={() => dispatch(setWishlistOpen(false))} />
    </>
  );
};

export default Navbar;
