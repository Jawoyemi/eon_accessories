import { BrowserRouter as Router, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { HelmetProvider, Helmet } from 'react-helmet-async'
import { fetchUserProfile } from './redux/slices/authSlice'
import { fetchCart } from './redux/slices/cartSlice'
import { fetchWishlist } from './redux/slices/wishlistSlice'

// Components
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import AnimatedRoutes from './AnimatedRoutes'
import ScrollToTop from './components/ScrollToTop'
import WhatsAppButton from './components/common/WhatsAppButton'
import DeviceRestriction from './components/layout/DeviceRestriction'
import './styles/admin.css'


function App() {
  const dispatch = useDispatch()
  const { isAuthenticated } = useSelector((state) => state.auth)

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchUserProfile())
      dispatch(fetchCart())
      dispatch(fetchWishlist())
    }
  }, [dispatch, isAuthenticated])

  return (
    <HelmetProvider>
      <Router>
        <Helmet>
          <title>Eon Accessories | Premium Jewelry & Essentials</title>
          <meta name="description" content="Discover premium jewelry, accessories, and essentials at Eon Accessories. Wine & White Elegance for every occasion." />
          <meta property="og:title" content="Eon Accessories | Premium Jewelry & Essentials" />
          <meta property="og:description" content="Discover premium jewelry, accessories, and essentials at Eon Accessories." />
          <meta property="og:type" content="website" />
          <meta name="twitter:card" content="summary_large_image" />
        </Helmet>
        <ScrollToTop />
        <DeviceRestriction>
          <Layout>
            <AnimatedRoutes />
          </Layout>
        </DeviceRestriction>
      </Router>
    </HelmetProvider>
  )
}

const Layout = ({ children }) => {
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 flex flex-col">
      {!isAdmin && <Navbar />}
      <main className={`flex-grow ${!isLanding && !isAdmin ? 'pt-16' : ''}`}>
        {children}
      </main>
      {!isAdmin && <WhatsAppButton />}
      {!isAdmin && location.pathname === '/' && <Footer />}
    </div>
  );
};

export default App
