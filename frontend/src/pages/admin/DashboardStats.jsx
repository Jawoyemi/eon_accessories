import { useEffect, useState } from "react";
import { adminAPI } from "../../services/api";
import SalesChart from "../../components/admin/SalesChart";
import { Banknote, Package, ShoppingBag } from "lucide-react";

const DashboardStats = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminAPI.getDashboardStats()
      .then(res => setStats(res.data))
      .catch(e => setError("Cannot load stats. Please try logging in again."));
  }, []);

  if (error) return <div className="text-red-500 mb-8">{error}</div>;
  if (!stats) return <div className="mb-8 p-12 bg-white dark:bg-gray-800 rounded-3xl animate-pulse flex items-center justify-center text-gray-400">Loading metrics...</div>;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* ... existing cards ... */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/50">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
              <Banknote className="text-green-600 dark:text-green-400" size={24} />
            </div>
            <span className="text-green-500 text-xs font-bold bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg">
              +12%
            </span>
          </div>
          <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Total Revenue</h3>
          <div className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">₦{stats.revenue.total.toLocaleString()}</div>
          <div className="text-xs text-gray-400 mt-2">
            +₦{stats.revenue.monthly.toLocaleString()} this month
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/50">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <Package className="text-blue-600 dark:text-blue-400" size={24} />
            </div>
            <span className="text-blue-500 text-xs font-bold bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-lg">
              Active
            </span>
          </div>
          <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Total Orders</h3>
          <div className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{stats.orders.total}</div>
          <div className="text-xs text-gray-400 mt-2">
            {stats.orders.pending} pending processing
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/50">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
              <ShoppingBag className="text-orange-600 dark:text-orange-400" size={24} />
            </div>
            <span className="text-orange-500 text-xs font-bold bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-lg">
              Stock
            </span>
          </div>
          <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Inventory</h3>
          <div className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{stats.products.total}</div>
          <div className="text-xs text-gray-400 mt-2">
            {stats.products.out_of_stock > 0 ? (
              <span className="text-red-500 font-medium">{stats.products.out_of_stock} out of stock</span>
            ) : (
              "Healthy stock levels"
            )}
          </div>
        </div>
      </div>

      <SalesChart data={stats.sales_chart} />
    </>
  );
};

export default DashboardStats;
