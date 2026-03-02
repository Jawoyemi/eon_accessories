import React from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import DashboardStats from './DashboardStats';
import ProductsSection from './ProductsSection';
import OrdersSection from './OrdersSection';

const AdminDashboard = () => {
  const navigate = useNavigate();

  return (
    <AdminLayout>
      <div className="admin-header">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors duration-300">Dashboard Overview</h1>
          <p className="text-gray-500 dark:text-gray-400 transition-colors duration-300">Welcome back, Admin</p>
        </div>
        <div className="flex gap-3">
          <button
            className="admin-btn admin-btn-primary"
            onClick={() => navigate('/admin/products')}
          >
            + Add Product
          </button>
        </div>
      </div>

      <DashboardStats />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <OrdersSection
          limit={5}
          title="Recent Orders"
          headerAction={
            <button
              className="text-sm text-wine-600 dark:text-wine-400 hover:text-wine-700 dark:hover:text-wine-300 font-medium transition-colors"
              onClick={() => navigate('/admin/orders')}
            >
              View All
            </button>
          }
        />

        <div className="admin-card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white">Top Products</h3>
            <button
              className="text-sm text-wine-600 dark:text-wine-400 hover:text-wine-700 dark:hover:text-wine-300 font-medium transition-colors"
              onClick={() => navigate('/admin/products')}
            >
              View All
            </button>
          </div>
          <ProductsSection limit={5} simpleView={true} />
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
