import { useState, useEffect } from "react";
import { Trash2, MessageSquare, Star, User, ShoppingBag } from "lucide-react";
import { adminAPI } from "../../services/api";
import StarRating from "../../components/ui/StarRating";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

const ReviewsSection = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getAllReviews();
            setReviews(res.data);
        } catch (error) {
            console.error("Error fetching reviews:", error);
            toast.error("Failed to load reviews");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const handleDeleteReview = async () => {
        if (!confirmDelete) return;
        try {
            setDeleting(true);
            await adminAPI.deleteReview(confirmDelete.id);
            toast.success("Review deleted successfully");
            setReviews(reviews.filter(r => r.id !== confirmDelete.id));
            setConfirmDelete(null);
        } catch (error) {
            toast.error("Failed to delete review");
        } finally {
            setDeleting(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-wine-700"></div>
        </div>
    );

    return (
        <section className="mt-8">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-playfair font-bold text-wine-900 dark:text-white">Customer Feedback</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage and moderate product reviews</p>
                </div>
                <div className="bg-wine-50 dark:bg-wine-900/20 px-4 py-2 rounded-xl border border-wine-100 dark:border-wine-800 text-center">
                    <span className="text-wine-700 dark:text-wine-400 font-bold text-sm block">{reviews.length}</span>
                    <span className="text-[10px] text-wine-600 dark:text-wine-500 uppercase tracking-widest font-bold">Total Reviews</span>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {reviews.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700 transition-colors duration-500">
                        <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">No reviews found</h3>
                    </div>
                ) : (
                    reviews.map((review) => (
                        <motion.div
                            key={review.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group"
                        >
                            <div className="flex flex-col md:flex-row justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-10 h-10 rounded-full bg-wine-50 dark:bg-wine-900/20 flex items-center justify-center text-wine-700 dark:text-wine-400 font-bold transition-colors duration-500">
                                            {review.user_name?.[0] || <User size={16} />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 dark:text-white transition-colors duration-500">{review.user_name}</h4>
                                            <div className="flex items-center gap-2">
                                                <StarRating rating={review.rating} size={12} />
                                                <span className="text-[10px] text-gray-400 font-medium">
                                                    {new Date(review.created_at).toLocaleDateString()}
                                                </span>
                                                {review.is_verified_purchase && (
                                                    <span className="text-[10px] bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full font-bold">Verified</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mb-3 text-xs font-medium text-wine-700 dark:text-wine-400 bg-wine-50/50 dark:bg-wine-900/10 px-3 py-1.5 rounded-lg w-fit transition-colors duration-500">
                                        <ShoppingBag size={12} />
                                        {review.product_name || "Product"}
                                    </div>
                                    {review.title && <h5 className="font-bold text-gray-900 dark:text-white mb-1 transition-colors duration-500">{review.title}</h5>}
                                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed italic transition-colors duration-500">
                                        &ldquo;{review.comment}&rdquo;
                                    </p>
                                </div>
                                <div className="flex md:flex-col justify-end gap-2">
                                    <button
                                        onClick={() => setConfirmDelete(review)}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                                        title="Delete Review"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {confirmDelete && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-gray-800 rounded-[2rem] p-8 max-w-sm w-full shadow-2xl border border-gray-100 dark:border-gray-700 transition-colors duration-500"
                        >
                            <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center text-red-600 mb-6 mx-auto transition-colors duration-500">
                                <Trash2 size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white mb-2 transition-colors duration-500">Delete Review?</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-center mb-8 transition-colors duration-500">
                                This will permanently remove the feedback from <span className="font-bold text-gray-900 dark:text-white transition-colors duration-500">{confirmDelete.user_name}</span>. This action cannot be undone.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setConfirmDelete(null)}
                                    className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold rounded-xl hover:bg-gray-200 transition-all transition-colors duration-500"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDeleteReview}
                                    disabled={deleting}
                                    className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 shadow-lg shadow-red-200 dark:shadow-none transition-all disabled:opacity-50"
                                >
                                    {deleting ? "Deleting..." : "Delete"}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default ReviewsSection;
