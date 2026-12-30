import { useState } from "react";
import axios from "axios";
import { Upload } from "lucide-react";
import { API_BASE } from "../../services/api";

const ADMIN_API_BASE = `${API_BASE}/admin`;
function getAuthHeader() {
  const token = localStorage.getItem("access_token");
  return { Authorization: `Bearer ${token}` };
}

const VARIANT_CONFIG = {
  Bonnets: ["Children", "Adult"],
  Scrunchies: ["Small", "Large"],
};

const AddProductForm = ({ onProductAdded }) => {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [preview, setPreview] = useState(null);

  // Dynamic variant state: { [sizeName]: { stock: 0, price: '' } }
  const [variantData, setVariantData] = useState({});
  const [isReversible, setIsReversible] = useState(false);
  const [hasWrap, setHasWrap] = useState(false);
  const [price, setPrice] = useState("");

  const handlePriceChange = (e) => {
    setPrice(e.target.value);
  };


  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  const [category, setCategory] = useState("");

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    setCategory(newCategory);

    // Auto-fill price for non-reversible bonnets
    if (newCategory === "Bonnets" && !isReversible) {
      setPrice("3500");
    }
  };

  const handleReversibleChange = (e) => {
    const checked = e.target.checked;
    setIsReversible(checked);

    if (category === "Bonnets") {
      // If has wrap is ON, price remains 3500 regardless of reversible status
      if (hasWrap) {
        setPrice("3500");
        setVariantData(prev => ({
          ...prev,
          "Children": { ...prev["Children"], price: "3500" },
          "Adult": { ...prev["Adult"], price: "3500" }
        }));
        return;
      }

      if (checked) {
        setVariantData(prev => ({
          ...prev,
          "Children": { ...prev["Children"], price: "4000" },
          "Adult": { ...prev["Adult"], price: "5000" }
        }));
        setPrice("4000");
      } else {
        setVariantData(prev => ({
          ...prev,
          "Children": { ...prev["Children"], price: "3500" },
          "Adult": { ...prev["Adult"], price: "3500" }
        }));
        setPrice("3500");
      }
    }
  };

  const handleWrapChange = (e) => {
    const checked = e.target.checked;
    setHasWrap(checked);

    if (category === "Bonnets") {
      if (checked) {
        // 'With Wrap' is always 3500 according to user
        setVariantData(prev => ({
          ...prev,
          "Children": { ...prev["Children"], price: "3500" },
          "Adult": { ...prev["Adult"], price: "3500" }
        }));
        setPrice("3500");
      } else {
        // If wrap removed, revert to reversible pricing if applicable
        if (isReversible) {
          setVariantData(prev => ({
            ...prev,
            "Children": { ...prev["Children"], price: "4000" },
            "Adult": { ...prev["Adult"], price: "5000" }
          }));
          setPrice("4000");
        } else {
          setPrice("3500");
        }
      }
    }
  };



  const handleVariantChange = (size, field, value) => {
    setVariantData(prev => ({
      ...prev,
      [size]: {
        ...prev[size],
        [field]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    const formData = new FormData(e.target);
    // Explicitly set category just in case, though form data should catch it if named correctly
    // form data picks up "category" from select name="category"

    try {
      // Create product first
      const productResponse = await axios.post(`${ADMIN_API_BASE}/products`, formData, {
        headers: getAuthHeader()
      });

      const productId = productResponse.data.id;

      // Create variants
      // Only process variants allowed for the current category
      const allowedSizes = VARIANT_CONFIG[category] || [];
      const variantsToSubmit = allowedSizes.filter(size => {
        const data = variantData[size];
        return data && (parseInt(data.stock) > 0);
      });

      if (variantsToSubmit.length > 0) {
        const variantFormData = new FormData();

        variantsToSubmit.forEach(size => {
          const data = variantData[size];
          variantFormData.append('sizes', size);
          variantFormData.append('stock_quantities', data.stock);
          variantFormData.append('prices', data.price || 0);
        });

        await axios.post(`${ADMIN_API_BASE}/products/${productId}/variants`, variantFormData, {
          headers: getAuthHeader()
        });
      }

      e.target.reset();
      setPreview(null);
      setVariantData({});
      setCategory("");
      setPrice("");
      setIsReversible(false);
      setHasWrap(false);


      if (onProductAdded) onProductAdded();
    } catch (e) {
      setErr("Failed to add product. Please check all fields.");
    }
    setLoading(false);
  };

  const allowedSizes = VARIANT_CONFIG[category] || [];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8 transition-colors duration-300">
      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6 border-b border-gray-200 dark:border-gray-700 pb-2 transition-colors duration-300">Add New Product</h3>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload Section */}
        <div className="flex justify-center mb-6">
          <div className="w-full max-w-md">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Product Image</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md hover:border-wine-500 transition-colors relative bg-gray-50 dark:bg-gray-700/50">
              <div className="space-y-1 text-center">
                {preview ? (
                  <img src={preview} alt="Preview" className="mx-auto h-48 object-contain" />
                ) : (
                  <Upload className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                )}
                <div className="flex text-sm text-gray-600 dark:text-gray-400 justify-center">
                  <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-wine-600 dark:text-wine-400 hover:text-wine-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-wine-500">
                    <span>Upload a file</span>
                    <input id="file-upload" name="image" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} required />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG, GIF up to 2MB</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Product Name</label>
              <input name="name" type="text" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-wine-500 focus:ring-wine-500 sm:text-sm p-2 border transition-colors duration-300" required />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Price (₦)</label>
              <input name="price" type="number" step="0.01" value={price} onChange={handlePriceChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-wine-500 focus:ring-wine-500 sm:text-sm p-2 border transition-colors duration-300" required />
              {category === 'Bonnets' && <p className="mt-1 text-xs text-gray-500">Base price for non-variant display</p>}
            </div>


            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
              <select name="category" value={category} onChange={handleCategoryChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-wine-500 focus:ring-wine-500 sm:text-sm p-2 border transition-colors duration-300" required>
                <option value="">Select Category</option>
                <option value="Bonnets">Bonnets</option>
                <option value="Pillowcases">Pillowcases</option>
                <option value="Scrunchies">Scrunchies</option>
                <option value="Headbands">Headbands</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Stock Quantity</label>
              <input name="stock_quantity" type="number" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-wine-500 focus:ring-wine-500 sm:text-sm p-2 border transition-colors duration-300" required />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Material</label>
              <input name="material" type="text" placeholder="e.g. Silk, Satin" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-sm focus:border-wine-500 focus:ring-wine-500 sm:text-sm p-2 border transition-colors duration-300" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Color</label>
                <input name="color" type="text" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-wine-500 focus:ring-wine-500 sm:text-sm p-2 border transition-colors duration-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Full Width Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
          <textarea name="description" rows={3} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-wine-500 focus:ring-wine-500 sm:text-sm p-2 border transition-colors duration-300" required />
        </div>

        {/* Size Variants */}
        {allowedSizes.length > 0 && (
          <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-md transition-colors duration-300">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Size Variants (Optional)</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Add stock quantities for different sizes. Leave at 0 to skip.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allowedSizes.map((size) => (
                <div key={size} className="space-y-2 p-3 bg-white dark:bg-gray-800 rounded shadow-sm">
                  <h5 className="text-sm font-semibold text-gray-800 dark:text-gray-200">{size}</h5>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">Stock</label>
                    <input
                      type="number"
                      min="0"
                      value={variantData[size]?.stock || 0}
                      onChange={(e) => handleVariantChange(size, 'stock', parseInt(e.target.value) || 0)}
                      className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-wine-500 focus:ring-wine-500 text-xs p-2 border"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">Price (₦)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Optional"
                      value={variantData[size]?.price || ''}
                      onChange={(e) => handleVariantChange(size, 'price', e.target.value)}
                      className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-wine-500 focus:ring-wine-500 text-xs p-2 border"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Options */}
        <div className="flex flex-wrap items-center gap-6 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-md transition-colors duration-300">
          {category === 'Bonnets' && (
            <label className="flex items-center">
              <input
                name="is_reversible"
                type="checkbox"
                checked={isReversible}
                onChange={handleReversibleChange}
                className="h-4 w-4 text-wine-600 focus:ring-wine-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm font-medium text-wine-700 dark:text-wine-400">Reversible (₦4k/₦5k)</span>
            </label>
          )}
          {category === 'Bonnets' && (
            <label className="flex items-center">
              <input
                name="has_wrap"
                type="checkbox"
                checked={hasWrap}
                onChange={handleWrapChange}
                className="h-4 w-4 text-wine-600 focus:ring-wine-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm font-medium text-wine-700 dark:text-wine-400">With Wrap (₦3.5k)</span>
            </label>
          )}

          <label className="flex items-center">
            <input name="is_featured" type="checkbox" className="h-4 w-4 text-wine-600 focus:ring-wine-500 border-gray-300 rounded" />
            <span className="ml-2 text-sm text-gray-900 dark:text-gray-100">Featured Product</span>
          </label>
          <label className="flex items-center">
            <input name="is_active" type="checkbox" className="h-4 w-4 text-wine-600 focus:ring-wine-500 border-gray-300 rounded" defaultChecked />
            <span className="ml-2 text-sm text-gray-900 dark:text-gray-100">Active</span>
          </label>
        </div>


        {/* Actions */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex justify-center py-2 px-8 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-wine-700 hover:bg-wine-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wine-500 disabled:opacity-50 transition-colors"
          >
            {loading ? "Adding Product..." : "Add Product"}
          </button>
        </div>

        {
          err && (
            <div className="rounded-md bg-red-50 p-4 mt-4">
              <div className="flex">
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{err}</p>
                  </div>
                </div>
              </div>
            </div>
          )
        }
      </form >
    </div >
  );
};

export default AddProductForm;
