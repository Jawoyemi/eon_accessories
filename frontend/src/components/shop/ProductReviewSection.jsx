import { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Star, MessageSquare, ShieldCheck, User, Loader2 } from 'lucide-react';
import { reviewsAPI } from '../../services/api';
import { motion } from 'framer-motion';
import StarRating from '../ui/StarRating';
import { toast } from 'react-hot-toast';

const ProductReviewSection = ({ productId, autoReview = false }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const sectionRef = useRef(null);
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  
  // Form state
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (autoReview && isAuthenticated && !isLoading) {
      setShowForm(true);
      setTimeout(() => {
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 500);
    }
  }, [autoReview, isAuthenticated, isLoading]);

  const fetchReviews = async () => {
    try {
      setIsLoading(true);
      const res = await reviewsAPI.getProductReviews(productId);
      setReviews(res.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchReviews();
    }
  }, [productId]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    try {
      setIsSubmitting(true);
      await reviewsAPI.createReview({
        product_id: parseInt(productId),
        rating,
        title,
        comment
      });
      toast.success('Thank you for your review!');
      setShowForm(false);
      setRating(5);
      setTitle('');
      setComment('');
      fetchReviews();
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Failed to submit review';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length 
    : 0;

  return (
    <section id="reviews" ref={sectionRef} className="mt-24 border-t border-gray-100 dark:border-gray-800 pt-16">
      <h2 className="text-3xl font-playfair font-bold text-wine-900 dark:text-white mb-10">Customer Reviews</h2>
      
      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-start gap-12">
        {/* Review Summary */}
        <div className="w-full lg:w-1/3">
          
          <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 mb-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="text-5xl font-bold text-wine-900 dark:text-white">{averageRating.toFixed(1)}</div>
              <div>
                <StarRating rating={averageRating} size={20} className="mb-1" />
                <p className="text-sm text-gray-500 dark:text-gray-400">Based on {reviews.length} reviews</p>
              </div>
            </div>

            {/* Rating Breakdown - Jumia Vibes */}
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = reviews.filter(r => Math.round(r.rating) === star).length;
                const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-3 text-sm">
                    <div className="flex items-center gap-1 w-8">
                      <span className="font-bold text-gray-700 dark:text-gray-300">{star}</span>
                      <Star size={12} className="text-yellow-400 fill-yellow-400" />
                    </div>
                    <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-wine-700"
                      />
                    </div>
                    <div className="w-8 text-right text-gray-400 font-medium">{count}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {!showForm && isAuthenticated && (
            <button 
              onClick={() => setShowForm(true)}
              className="w-full py-4 px-6 bg-wine-900 text-white font-bold text-sm uppercase tracking-widest rounded-xl hover:bg-wine-800 shadow-wine-lg transition-all flex items-center justify-center gap-2"
            >
              <MessageSquare size={18} />
              Write a Review
            </button>
          )}

          {!isAuthenticated && (
            <div className="p-6 bg-gray-100 dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400">Only verified customers who have purchased this product can leave a review.</p>
              <Link to="/login" className="text-sm font-bold text-wine-700 dark:text-wine-400 mt-2 block hover:underline">Sign in to leave a review</Link>
            </div>
          )}
        </div>

        {/* Review List or Form */}
        <div className="lg:w-2/3 w-full">
          {showForm ? (
            <div className="bg-gray-50 dark:bg-gray-900/50 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold text-wine-900 dark:text-white">Share Your Experience</h3>
                <button 
                  onClick={() => setShowForm(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Your Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className="transition-transform hover:scale-110 active:scale-95"
                      >
                        <Star 
                          size={32} 
                          className={s <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200 dark:text-gray-700"} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Review Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Luxurious Feel, Highly Recommended"
                    className="w-full bg-white dark:bg-gray-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-wine-500 transition-all text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Your Review</label>
                  <textarea
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell others what you loved about this product..."
                    className="w-full bg-white dark:bg-gray-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-wine-500 transition-all text-gray-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-wine-700 text-white font-bold text-sm uppercase tracking-widest rounded-xl hover:bg-wine-800 shadow-wine-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      Submitting...
                    </>
                  ) : (
                    'Publish Review'
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Filter and Sort Header */}
              {reviews.length > 0 && (
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 dark:border-gray-800 pb-6 uppercase tracking-widest text-[10px] font-bold text-gray-400">
                  <div className="flex gap-6">
                    <button className="text-wine-700 border-b-2 border-wine-700 pb-1">All Reviews</button>
                    <button className="hover:text-gray-600 transition-colors">With Photos</button>
                    <button className="hover:text-gray-600 transition-colors">Verified Only</button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>Sort by:</span>
                    <select className="bg-transparent border-none text-wine-900 dark:text-white focus:ring-0 cursor-pointer pr-8 py-0">
                      <option className="bg-white dark:bg-gray-900">Newest First</option>
                      <option className="bg-white dark:bg-gray-900">Highest Rated</option>
                      <option className="bg-white dark:bg-gray-900">Lowest Rated</option>
                    </select>
                  </div>
                </div>
              )}
              {isLoading ? (
                [1,2].map(i => (
                  <div key={i} className="animate-pulse bg-gray-50 dark:bg-gray-900/50 h-40 rounded-3xl border border-gray-100 dark:border-gray-800"></div>
                ))
              ) : reviews.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 dark:bg-gray-900/50 rounded-[3rem] border border-dashed border-gray-200 dark:border-gray-800">
                  <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4 text-gray-300">
                    <MessageSquare size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No reviews yet</h3>
                  <p className="text-gray-500 dark:text-gray-400">Be the first to share your experience with this product!</p>
                </div>
              ) : (
                <motion.div 
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: { transition: { staggerChildren: 0.1 } }
                  }}
                  className="space-y-8"
                >
                  {reviews.map((review, idx) => (
                    <motion.div 
                      key={review.id} 
                      variants={{
                        hidden: { opacity: 0, y: 20 },
                        visible: { opacity: 1, y: 0 }
                      }}
                      className="bg-white dark:bg-gray-800/50 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 group hover:shadow-xl transition-all duration-500"
                    >
                      <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-wine-50 dark:bg-wine-900/20 flex items-center justify-center text-wine-700 dark:text-wine-400 font-bold border border-wine-100 dark:border-wine-800">
                            {review.user_name?.[0] || 'U'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-sm">{review.user_name || 'Anonymous User'}</h4>
                              {review.is_verified_purchase && (
                                <span className="flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">
                                  <ShieldCheck size={10} />
                                  Verified
                                </span>
                              )}
                            </div>
                            <StarRating rating={review.rating} size={14} />
                          </div>
                        </div>
                        <span className="text-xs text-gray-400 font-medium">
                          {new Date(review.created_at).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </span>
                      </div>

                      {review.title && (
                        <h5 className="text-lg font-bold text-wine-900 dark:text-white mb-3">{review.title}</h5>
                      )}
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic">
                        &ldquo;{review.comment}&rdquo;
                      </p>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductReviewSection;
