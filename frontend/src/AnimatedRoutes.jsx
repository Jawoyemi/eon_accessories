import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Pages
import Landing from './pages/Landing';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Profile from './pages/Profile';
import OrdersPage from './pages/OrdersPage';
import Invoice from './pages/Invoice';
import AdminDashboard from './pages/admin/AdminDashboard';
import EditProductPage from './pages/admin/EditProductPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AddProductPage from './pages/admin/AddProductPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';
import ProfileEdit from './pages/ProfileEdit';
import RefundPolicy from './pages/RefundPolicy';
import TermsOfService from './pages/TermsOfService';
import NotFound from './pages/NotFound';

// Components
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminRoute from './components/auth/AdminRoute';
import PageTransition from './components/layout/PageTransition';

const AnimatedRoutes = () => {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                {/* Public Routes */}
                <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
                <Route path="/shop" element={<PageTransition><Shop /></PageTransition>} />
                <Route path="/product/:id" element={<PageTransition><ProductDetail /></PageTransition>} />
                <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
                <Route path="/signup" element={<PageTransition><Signup /></PageTransition>} />
                <Route path="/forgot-password" element={<PageTransition><ForgotPassword /></PageTransition>} />

                {/* Protected Routes */}
                <Route path="/checkout" element={
                    <ProtectedRoute>
                        <PageTransition><Checkout /></PageTransition>
                    </ProtectedRoute>
                } />
                <Route path="/profile" element={
                    <ProtectedRoute>
                        <PageTransition><Profile /></PageTransition>
                    </ProtectedRoute>
                } />
                <Route path="/profile/edit" element={
                    <ProtectedRoute>
                        <PageTransition><ProfileEdit /></PageTransition>
                    </ProtectedRoute>
                } />
                <Route path="/orders" element={
                    <ProtectedRoute>
                        <PageTransition><OrdersPage /></PageTransition>
                    </ProtectedRoute>
                } />
                <Route path="/invoice/:orderId" element={
                    <ProtectedRoute>
                        <PageTransition><Invoice /></PageTransition>
                    </ProtectedRoute>
                } />

                {/* Admin Routes */}
                <Route path="/admin" element={
                    <AdminRoute>
                        <PageTransition><AdminDashboard /></PageTransition>
                    </AdminRoute>
                } />
                <Route path="/admin/edit-product/:id" element={
                    <AdminRoute>
                        <PageTransition><EditProductPage /></PageTransition>
                    </AdminRoute>
                } />
                <Route path="/admin/products" element={
                    <AdminRoute>
                        <PageTransition><AdminProductsPage /></PageTransition>
                    </AdminRoute>
                } />
                <Route path="/admin/products/add" element={
                    <AdminRoute>
                        <PageTransition><AddProductPage /></PageTransition>
                    </AdminRoute>
                } />
                <Route path="/admin/orders" element={
                    <AdminRoute>
                        <PageTransition><AdminOrdersPage /></PageTransition>
                    </AdminRoute>
                } />
                <Route path="/admin/customers" element={
                    <AdminRoute>
                        <PageTransition><AdminCustomersPage /></PageTransition>
                    </AdminRoute>
                } />
                <Route path="/admin/reviews" element={
                    <AdminRoute>
                        <PageTransition><AdminReviewsPage /></PageTransition>
                    </AdminRoute>
                } />

                {/* Legal & Compliance */}
                <Route path="/refund-policy" element={<PageTransition><RefundPolicy /></PageTransition>} />
                <Route path="/terms-of-service" element={<PageTransition><TermsOfService /></PageTransition>} />

                {/* 404 Not Found */}
                <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
            </Routes>
        </AnimatePresence>
    );
};

export default AnimatedRoutes;
