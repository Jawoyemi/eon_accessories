import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import axios from "axios";
import AdminLayout from "../../components/admin/AdminLayout";
import EditProductForm from "./EditProductForm";
import { ArrowLeft } from "lucide-react";
import { API_BASE } from "../../services/api";

function getAuthHeader() {
  const token = localStorage.getItem("access_token");
  return { Authorization: `Bearer ${token}` };
}

export default function EditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector(state => state.auth.user);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restrict access to admins only
    if (user && !user.is_admin) {
      navigate("/admin");
      return;
    }

    if (!user) return;

    axios
      .get(`${API_BASE}/admin/products/${id}`, { headers: getAuthHeader() })
      .then(res => { setProduct(res.data); setLoading(false); })
      .catch(() => { setLoading(false); alert("Failed to fetch product"); });
  }, [id, user, navigate]);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-gray-500 dark:text-gray-400">Loading...</div>
        </div>
      </AdminLayout>
    );
  }

  if (!product) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-gray-500 dark:text-gray-400">Product not found.</div>
        </div>
      </AdminLayout>
    );
  }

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
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors duration-300">
            Edit Product
          </h1>
          <p className="text-gray-500 dark:text-gray-400 transition-colors duration-300">
            Update product details and information.
          </p>
        </div>
      </div>

      <div className="max-w-4xl">
        <EditProductForm
          product={product}
          onSaved={() => navigate("/admin/products")}
          onCancel={() => navigate("/admin/products")}
        />
      </div>
    </AdminLayout>
  );
}
