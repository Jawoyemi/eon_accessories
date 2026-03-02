import React from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import AddProductForm from './AddProductForm';
import { ArrowLeft } from 'lucide-react';

const AddProductPage = () => {
    const navigate = useNavigate();

    return (
        <AdminLayout>
            <div className="admin-header mb-6">
                <div>
                    <button
                        onClick={() => navigate('/admin/products')}
                        className="flex items-center text-gray-500 hover:text-wine-700 dark:text-gray-400 dark:hover:text-wine-400 mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Products
                    </button>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors duration-300">Add New Product</h1>
                    <p className="text-gray-500 dark:text-gray-400 transition-colors duration-300">Create a new product for your store.</p>
                </div>
            </div>

            <div className="max-w-4xl">
                <AddProductForm onProductAdded={() => navigate('/admin/products')} />
            </div>
        </AdminLayout>
    );
};

export default AddProductPage;
