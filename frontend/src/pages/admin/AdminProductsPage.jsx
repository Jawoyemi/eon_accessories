import React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import ProductsSection from './ProductsSection';

const AdminProductsPage = () => {
    return (
        <AdminLayout>
            <div className="admin-header flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors duration-300">Manage Products</h1>
                    <p className="text-gray-500 dark:text-gray-400 transition-colors duration-300">Add, edit, or remove products from your store.</p>
                </div>
                <Link to="/admin/products/add" className="btn-wine flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Product
                </Link>
            </div>
            <div className="admin-card">
                <ProductsSection />
            </div>
        </AdminLayout>
    );
};

export default AdminProductsPage;
