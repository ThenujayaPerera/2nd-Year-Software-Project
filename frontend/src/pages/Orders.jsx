import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, Truck, CheckCircle, AlertCircle, ShoppingBag, ArrowRight, ShieldCheck, MessageSquare, Download, Star, X } from 'lucide-react';
import Layout from '../components/Layout';
import OrderTrackingStepper from '../components/OrderTrackingStepper';
import { useAuthStore } from '../store';
import { downloadDirectInvoicePdf } from '../utils/invoicePdf';
import { orderAPI, reviewAPI } from '../services/api';
import { toWhatsAppHref, useShopDetails } from '../context/ShopDetailsContext';

export default function Orders() {
  const { shopDetails } = useShopDetails();
  const { user, isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');
  const [userReviews, setUserReviews] = useState([]);
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHoverRating, setReviewHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const fetchUserReviews = useCallback(() => {
    if (!user?.email) return;
    reviewAPI.getUserReviews(user.email)
      .then((res) => {
        if (Array.isArray(res.data)) setUserReviews(res.data);
      })
      .catch((err) => console.warn('Could not fetch user reviews:', err));
  }, [user?.email]);

  const fetchOrders = useCallback(async (silent = false) => {
    if (!user?.email) {
      setOrders([]);
      setOrdersError('');
      setLoading(false);
      return;
    }
    if (!silent) setLoading(true);
    try {
      const { data } = await orderAPI.getMyOrders();
      if (!Array.isArray(data)) throw new Error('Unexpected order response.');
      setOrders(data);
      setOrdersError('');
    } catch (err) {
      console.warn('Could not fetch live orders:', err);
      setOrdersError(
        err.response?.status === 401
          ? 'Your sign-in session has expired. Please sign in again to view your orders.'
          : err.response?.data?.message || 'Unable to load your orders. Please try again.'
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, [user?.email]);

  const handleOpenReview = (order, item) => {
    setReviewModal({ order, item });
    setReviewRating(5);
    setReviewHoverRating(0);
    setReviewComment('');
    setReviewError('');
    setReviewSuccess('');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModal) return;
    if (!reviewComment.trim()) {
      setReviewError('Please enter a review comment before submitting.');
      return;
    }

    setReviewSubmitting(true);
    setReviewError('');

    try {
      await reviewAPI.submit({
        productId: reviewModal.item.productId,
        orderNumber: reviewModal.order.orderNumber,
        userEmail: user?.email,
        userName: user?.name || user?.email?.split('@')[0] || 'Verified Customer',
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewSuccess('Thank you! Your feedback has been received and will appear after administrator approval.');
      fetchUserReviews();
      setTimeout(() => {
        setReviewModal(null);
        setReviewSuccess('');
      }, 2200);
    } catch (err) {
      console.error('Failed to submit review:', err);
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to submit review. Please try again.';
      setReviewError(msg);
    } finally {
      setReviewSubmitting(false);
    }
  };

  useEffect(() => {
    fetchOrders(false);
    fetchUserReviews();

    if (!user?.email) return;

    // Poll with the authenticated API client because EventSource cannot send the bearer token.
    const interval = setInterval(() => {
      fetchOrders(true);
      fetchUserReviews();
    }, 6000);
    const onFocus = () => {
      fetchOrders(true);
      fetchUserReviews();
    };
    window.addEventListener('focus', onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [user?.email, fetchOrders, fetchUserReviews]);

  const statusColors = {
    PLACED: 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    PROCESSING: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    SHIPPED: 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    DELIVERED: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    PENDING: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    CANCELLED: 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800',
  };

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-6 sm:py-12 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-10">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-blue-600 dark:text-blue-400 font-bold text-[11px] sm:text-xs tracking-widest uppercase">NVSHOP.LK ORDERS</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                  </span>
                  Auto-refresh active
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mt-0.5 sm:mt-1">My Orders & Tracking</h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Order status refreshes automatically every 6 seconds.</p>
            </div>
            <Link
              to="/products"
              className="w-full sm:w-auto justify-center px-4 sm:px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-2 shadow-md shadow-blue-500/20"
            >
              <ShoppingBag className="w-4 h-4" /> Shop More
            </Link>
          </div>

          {!isAuthenticated && !user ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 text-center border border-slate-100 dark:border-slate-800 shadow-sm max-w-xl mx-auto space-y-6">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto">
                <Package className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Track Your Orders</h2>
                <p className="text-slate-600 dark:text-slate-400 text-sm">Please log in to view your placed orders, tracking numbers, and warranty details.</p>
              </div>
              <Link
                to="/login"
                className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all"
              >
                Sign In to Account
              </Link>
            </div>
          ) : loading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 animate-pulse space-y-4">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
                  <div className="h-10 bg-slate-100 dark:bg-slate-800/60 rounded" />
                </div>
              ))}
            </div>
          ) : ordersError && orders.length === 0 ? (
            <div role="alert" className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-red-200 dark:border-red-900 shadow-sm space-y-4">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">Orders unavailable</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">{ordersError}</p>
              </div>
              <button
                type="button"
                onClick={() => fetchOrders(false)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl"
              >
                Try Again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
              <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-3xl flex items-center justify-center mx-auto">
                <ShoppingBag className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">No Orders Placed Yet</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">You haven't made any purchases with account {user?.email}. Browse our official collection to place your first order!</p>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-blue-500/20"
              >
                Browse Products <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {ordersError && (
                <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                  {ordersError}
                </div>
              )}
              {orders.map((order) => (
                <div key={order.id} className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 sm:space-y-6 transition-all hover:shadow-md hover:border-blue-200 dark:hover:border-slate-700">
                  {/* Order Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono">{order.orderNumber}</span>
                        <span className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase border ${statusColors[order.status] || 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 mt-1">Placed on {new Date(order.createdAt || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 font-medium">Total Amount</p>
                      <p className="text-lg sm:text-xl font-black text-blue-600 dark:text-blue-400">LKR {order.totalAmount?.toLocaleString()}</p>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 space-x-1.5">
                        <span>Subtotal: LKR {(order.subtotal || 0).toLocaleString()}</span>
                        <span>•</span>
                        <span>VAT: LKR {(order.tax || 0).toLocaleString()}</span>
                        <span>•</span>
                        <span>Delivery: {(order.shippingCost || 0) === 0 ? 'FREE' : `LKR ${(order.shippingCost || 0).toLocaleString()}`}</span>
                      </div>
                    </div>
                  </div>

                  {/* Visual Order Tracking Stepper Timeline */}
                  <OrderTrackingStepper
                    status={order.status}
                    orderNumber={order.orderNumber}
                    createdAt={order.createdAt}
                    courier={order.courier}
                  />

                  {/* Items List */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Order Items</h4>
                    <div className="space-y-2">
                      {order.items?.map((item) => {
                        const existingReview = userReviews.find(
                          (r) => r.orderNumber === order.orderNumber && Number(r.productId) === Number(item.productId)
                        );

                        return (
                          <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                              {item.productImage && (
                                <img src={item.productImage} alt={item.productName} className="w-12 h-12 object-contain bg-white dark:bg-slate-800 rounded-xl p-1 border border-slate-100 dark:border-slate-700" />
                              )}
                              <div>
                                <p className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{item.productName}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Qty: {item.quantity} × LKR {item.price?.toLocaleString()}</p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-3">
                              <span className="font-bold text-sm text-slate-900 dark:text-white">LKR {item.subtotal?.toLocaleString()}</span>

                              {order.status === 'DELIVERED' && (
                                existingReview ? (
                                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
                                    existingReview.status === 'APPROVED' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' :
                                    existingReview.status === 'REJECTED' ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800' :
                                    'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                                  }`}>
                                    <Star className="w-3.5 h-3.5 fill-current" />
                                    {existingReview.status === 'APPROVED' ? 'Review Approved' :
                                     existingReview.status === 'REJECTED' ? 'Review Rejected' :
                                     'Review Under Moderation'}
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => handleOpenReview(order, item)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                                  >
                                    <Star className="w-3.5 h-3.5 fill-white" />
                                    Rate & Review
                                  </button>
                                )
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Order Footer & Delivery Info */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                    <div>
                      <p><strong className="text-slate-800 dark:text-slate-200">Delivery Address:</strong> {order.shippingAddress}, {order.city}</p>
                      <p><strong className="text-slate-800 dark:text-slate-200">Payment:</strong> {order.paymentMethod} ({order.paymentStatus})</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => downloadDirectInvoicePdf(order, user)}
                        className="px-4 py-2 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Download className="w-4 h-4" /> Download Invoice
                      </button>
                      <a
                        href={toWhatsAppHref(shopDetails?.whatsapp) || '/contact'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 font-bold rounded-xl transition-all flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-4 h-4" /> WhatsApp Support
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Rate & Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Verified Customer Review</span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Rate & Review Product</h3>
              </div>
              <button
                onClick={() => setReviewModal(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4 mt-4">
              {/* Product preview */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-100 dark:border-slate-700">
                {reviewModal.item.productImage && (
                  <img src={reviewModal.item.productImage} alt={reviewModal.item.productName} className="w-12 h-12 object-contain bg-white dark:bg-slate-800 rounded-xl p-1 border border-slate-100 dark:border-slate-700" />
                )}
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">{reviewModal.item.productName}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">Order: {reviewModal.order.orderNumber} • Delivered</p>
                </div>
              </div>

              {/* Rating Star Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">Overall Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (reviewHoverRating || reviewRating) >= star;
                    return (
                      <button
                        type="button"
                        key={star}
                        onMouseEnter={() => setReviewHoverRating(star)}
                        onMouseLeave={() => setReviewHoverRating(0)}
                        onClick={() => setReviewRating(star)}
                        className="p-1 text-slate-300 dark:text-slate-600 hover:scale-110 transition-transform cursor-pointer"
                        aria-label={`${star} star`}
                      >
                        <Star className={`w-8 h-8 ${active ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
                      </button>
                    );
                  })}
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-2">
                    {(reviewHoverRating || reviewRating) === 5 ? '5 Stars - Excellent' :
                     (reviewHoverRating || reviewRating) === 4 ? '4 Stars - Very Good' :
                     (reviewHoverRating || reviewRating) === 3 ? '3 Stars - Good' :
                     (reviewHoverRating || reviewRating) === 2 ? '2 Stars - Fair' :
                     '1 Star - Poor'}
                  </span>
                </div>
              </div>

              {/* Comment textarea */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Your Comment & Feedback
                </label>
                <textarea
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Write your honest thoughts about product quality, performance, packaging, or delivery experience..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-2xl focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all resize-none"
                  required
                />
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                  Note: All reviews are moderated and verified before appearing publicly on the product and testimonials pages.
                </p>
              </div>

              {reviewError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 text-xs font-semibold rounded-xl border border-red-200 dark:border-red-800">
                  {reviewError}
                </div>
              )}

              {reviewSuccess && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs font-semibold rounded-xl border border-emerald-200 dark:border-emerald-800">
                  {reviewSuccess}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModal(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting || !reviewComment.trim()}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-amber-600/20 cursor-pointer"
                >
                  {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
