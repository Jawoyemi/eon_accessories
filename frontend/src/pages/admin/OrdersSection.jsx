
import { useState, useEffect } from "react";
import { adminAPI } from "../../services/api";
import { MoreHorizontal, Filter, ChevronDown, Search, Package, User as UserIcon } from 'lucide-react';
import { backendAssetUrl } from '../../services/api';

const OrdersSection = ({ limit, onSelectOrder, selectedOrderId, refreshTrigger, title, headerAction }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    status: 'all',
    price: 'all',
    sort: 'desc'
  });
  const [activeDropdown, setActiveDropdown] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAllOrders();
      setOrders(res.data);
      setError("");
    } catch {
      setOrders([]);
      setError("Cannot load orders.");
    }
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, [refreshTrigger]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (activeDropdown && !event.target.closest('.filter-dropdown')) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeDropdown]);

  const getFilteredOrders = () => {
    let result = [...orders];

    // Status Filter
    if (filters.status !== 'all') {
      result = result.filter(order => order.status === filters.status);
    }

    // Price Filter
    if (filters.price !== 'all') {
      result = result.filter(order => {
        const total = order.total;
        switch (filters.price) {
          case 'low': return total < 5000;
          case 'mid': return total >= 5000 && total <= 20000;
          case 'high': return total > 20000;
          default: return true;
        }
      });
    }

    // Sort
    result.sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return filters.sort === 'desc' ? dateB - dateA : dateA - dateB;
    });

    return limit ? result.slice(0, limit) : result;
  };

  const displayedOrders = getFilteredOrders();

  const toggleDropdown = (name) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  const handleFilterChange = (type, value) => {
    setFilters(prev => ({ ...prev, [type]: value }));
    setActiveDropdown(null);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm transition-colors duration-300">
      {(title || headerAction) && (
        <div className="flex justify-between items-center mb-6">
          {title && <h3 className="text-xl font-bold text-gray-800 dark:text-white">{title}</h3>}
          {headerAction}
        </div>
      )}
      {!limit && (
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto relative z-10">
            {/* Status Filter */}
            <div className="relative filter-dropdown">
              <button
                onClick={() => toggleDropdown('status')}
                className="flex items-center justify-between gap-2 px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 w-full min-w-[160px] transition-colors duration-300"
              >
                {filters.status === 'all' ? 'Any status' : filters.status.charAt(0).toUpperCase() + filters.status.slice(1)}
                <ChevronDown className={`w-4 h-4 transition-transform ${activeDropdown === 'status' ? 'rotate-180' : ''}`} />
              </button>

              {activeDropdown === 'status' && (
                <div className="absolute top-full left-0 mt-2 w-full bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-lg py-2 z-20">
                  {['all', 'paid', 'delivered', 'pending'].map(status => (
                    <button
                      key={status}
                      onClick={() => handleFilterChange('status', status)}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${filters.status === status ? 'text-orange-600 dark:text-orange-400 font-medium' : 'text-gray-600 dark:text-gray-400'}`}
                    >
                      {status === 'all' ? 'Any status' : status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Price Filter */}
            <div className="relative filter-dropdown">
              <button
                onClick={() => toggleDropdown('price')}
                className="flex items-center justify-between gap-2 px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 w-full min-w-[160px] transition-colors duration-300"
              >
                {filters.price === 'all' ? 'Any price' :
                  filters.price === 'low' ? 'Under ₦5,000' :
                    filters.price === 'mid' ? '₦5,000 - ₦20,000' : 'Over ₦20,000'}
                <ChevronDown className={`w-4 h-4 transition-transform ${activeDropdown === 'price' ? 'rotate-180' : ''}`} />
              </button>

              {activeDropdown === 'price' && (
                <div className="absolute top-full left-0 mt-2 w-full bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-lg py-2 z-20">
                  {[
                    { value: 'all', label: 'Any price' },
                    { value: 'low', label: 'Under ₦5,000' },
                    { value: 'mid', label: '₦5,000 - ₦20,000' },
                    { value: 'high', label: 'Over ₦20,000' }
                  ].map(option => (
                    <button
                      key={option.value}
                      onClick={() => handleFilterChange('price', option.value)}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${filters.price === option.value ? 'text-orange-600 dark:text-orange-400 font-medium' : 'text-gray-600 dark:text-gray-400'}`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sort Filter */}
          <div className="relative filter-dropdown w-full lg:w-auto z-10">
            <button
              onClick={() => toggleDropdown('sort')}
              className="flex items-center justify-between gap-2 px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 w-full lg:w-[160px] transition-colors duration-300"
            >
              {filters.sort === 'desc' ? 'Newest first' : 'Oldest first'}
              <ChevronDown className={`w-4 h-4 transition-transform ${activeDropdown === 'sort' ? 'rotate-180' : ''}`} />
            </button>

            {activeDropdown === 'sort' && (
              <div className="absolute top-full right-0 mt-2 w-full bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-lg py-2 z-20">
                {[
                  { value: 'desc', label: 'Newest first' },
                  { value: 'asc', label: 'Oldest first' }
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => handleFilterChange('sort', option.value)}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${filters.sort === option.value ? 'text-orange-600 dark:text-orange-400 font-medium' : 'text-gray-600 dark:text-gray-400'}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {loading ? <div>Loading...</div> : error ? <div className="text-red-500">{error}</div> :
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30">
                <th className="py-3 pl-4 first:rounded-tl-lg">Order</th>
                <th className="py-3">Items</th>
                <th className="py-3">Customer</th>
                <th className="py-3">Status</th>
                <th className="py-3">Total</th>
                <th className="py-3">Date</th>
                {!limit && <th className="py-3 last:rounded-tr-lg"></th>}
              </tr>
            </thead>
            <tbody className="text-sm">
              {displayedOrders.map(order => (
                <tr
                  key={order.id}
                  onClick={() => onSelectOrder && onSelectOrder(order)}
                  className={`group hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors border-b border-gray-50 dark:border-gray-700 last:border-0 ${selectedOrderId === order.id ? 'bg-gray-50 dark:bg-gray-700/50' : ''}`}
                >
                  <td className="py-3 pl-4 font-bold text-wine-900 dark:text-wine-400">
                    {order.order_number}
                  </td>
                  <td className="py-3">
                    <div className="flex -space-x-2 overflow-hidden">
                      {order.order_items?.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-gray-800 overflow-hidden bg-gray-100 dark:bg-gray-700">
                          {item.product?.image_url ? (
                            <img src={backendAssetUrl(item.product.image_url)} alt={item.product.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center bg-gray-100 dark:bg-gray-700">
                              <Package size={14} className="text-gray-400" />
                            </div>
                          )}
                        </div>
                      ))}
                      {(order.order_items?.length > 3) && (
                        <div className="flex items-center justify-center h-8 w-8 rounded-full ring-2 ring-white dark:ring-gray-800 bg-gray-100 dark:bg-gray-700 text-[10px] font-medium text-gray-500">
                          +{order.order_items.length - 3}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden shrink-0">
                        <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                          <UserIcon size={14} className="text-gray-400" />
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900 dark:text-white truncate max-w-[100px] sm:max-w-[140px]">
                          {order.user ? `${order.user.first_name} ${order.user.last_name[0]}.` : `Customer ${order.user_id}`}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${order.status === 'paid' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                      order.status === 'delivered' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                        order.status === 'shipped' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                          'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-3 font-medium text-gray-900 dark:text-white whitespace-nowrap">₦{order.total.toLocaleString()}</td>
                  <td className="py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </td>
                  {!limit && (
                    <td className="py-3 text-right pr-4">
                      <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreHorizontal className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    </div>
  );
};

export default OrdersSection;
