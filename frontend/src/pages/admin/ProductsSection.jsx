import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Edit2 } from "lucide-react";
import axios from "axios";
import { API_BASE, backendAssetUrl } from "../../services/api";


const ADMIN_API_BASE = `${API_BASE}/admin`;
function getAuthHeader() {
  const token = localStorage.getItem("access_token");
  return { Authorization: `Bearer ${token}` };
}

const ProductsSection = ({ limit, simpleView }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${ADMIN_API_BASE}/products`, { headers: getAuthHeader() });
      setProducts(res.data);
      setError("");
    } catch {
      setProducts([]);
      setError("Cannot load products.");
    }
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, []);

  // Custom delete handler with modal
  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleteLoading(true);
    try {
      await axios.delete(`${ADMIN_API_BASE}/products/${confirmDelete.id}`, {
        headers: getAuthHeader(),
      });
      // Re-fetch for backend sync (works for both hard and soft deletes)
      await fetchProducts();
      setConfirmDelete(null);
    } catch {
      alert("Failed to delete product.");
    }
    setDeleteLoading(false);
  };

  const displayedProducts = limit ? products.slice(0, limit) : products;

  if (simpleView) {
    return (
      <div className="overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Price</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {displayedProducts.map(product => (
              <tr key={product.id}>
                <td>
                  {product.image_url && (
                    <img src={backendAssetUrl(product.image_url)} alt={product.name} className="h-10 w-10 object-cover rounded" />
                  )}
                </td>
                <td className="font-medium">{product.name}</td>
                <td>₦{product.price}</td>
                <td>
                  <span className={product.stock_quantity <= 5 ? "text-red-600 font-bold" : ""}>
                    {product.stock_quantity}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <section className="mt-8">
      <h2 className="font-bold mb-2">Products</h2>

      {/* Custom Delete Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded shadow p-8 w-full max-w-sm text-center transition-colors duration-300">
            <div className="font-bold mb-3 text-gray-900 dark:text-white">
              Delete "{confirmDelete.name}"?
            </div>
            <div className="mb-2 text-red-600 dark:text-red-400">
              This action cannot be undone.
            </div>
            <div className="flex justify-center gap-4 mt-4">
              <button
                className="btn-red px-4 py-2"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Yes, Delete"}
              </button>
              <button
                className="btn-gray px-4 py-2"
                onClick={() => setConfirmDelete(null)}
                disabled={deleteLoading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products
            .filter(product => product.is_active)
            .map(product => (
              <div
                key={product.id}
                className="group bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all duration-300"
              >
                {/* Image Container */}
                <div className="relative aspect-[4/3] bg-gray-100 dark:bg-gray-700 overflow-hidden">
                  {product.image_url ? (
                    <img
                      src={backendAssetUrl(product.image_url)}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}

                  {/* Status Badge */}
                  <div className="absolute top-3 left-3">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${product.stock_quantity > 0
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                      {product.stock_quantity > 0 ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>

                  {/* Actions Overlay (Visible on Hover/Touch) */}
                  <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/admin/edit-product/${product.id}`); }}
                      className="p-2 bg-white/90 dark:bg-gray-800/90 text-gray-700 dark:text-gray-200 rounded-full shadow-sm hover:text-wine-700 dark:hover:text-wine-400 hover:bg-white dark:hover:bg-gray-800 transition-colors backdrop-blur-sm"
                      title="Edit Product"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setConfirmDelete(product); }}
                      className="p-2 bg-white/90 dark:bg-gray-800/90 text-gray-700 dark:text-gray-200 rounded-full shadow-sm hover:text-red-600 dark:hover:text-red-400 hover:bg-white dark:hover:bg-gray-800 transition-colors backdrop-blur-sm"
                      title="Delete Product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-playfair font-semibold text-gray-900 dark:text-white truncate pr-2" title={product.name}>
                      {product.name}
                    </h3>
                    <span className="font-semibold text-wine-700 dark:text-wine-400 whitespace-nowrap">
                      ₦{product.price.toLocaleString()}
                    </span>
                  </div>

                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 h-10">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <span>Stock: <span className="font-medium text-gray-900 dark:text-white">{product.stock_quantity}</span></span>
                    <span className="capitalize">{product.category || 'Uncategorized'}</span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}
    </section>
  );
};

export default ProductsSection;
