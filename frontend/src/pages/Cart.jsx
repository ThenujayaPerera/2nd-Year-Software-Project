import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import CartItem from '../components/CartItem';
import Alert from '../components/Alert';
import { useCartStore, useAuthStore, useComparisonStore } from '../store';
import { validateCoupon, calculateDiscount, AVAILABLE_COUPONS } from '../utils/coupons';
import { 
  ShoppingBag, ArrowRight, Trash2, Scale, Truck, ShieldCheck, 
  Store, Phone, CheckCircle, Tag, ArrowLeft, Check, X
} from 'lucide-react';

export default function Cart() {
  const navigate = useNavigate();
  const cart = useCartStore((state) => state.cart);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const appliedCoupon = useCartStore((state) => state.appliedCoupon);
  const setAppliedCoupon = useCartStore((state) => state.setAppliedCoupon);
  const removeCoupon = useCartStore((state) => state.removeCoupon);
  const { isAuthenticated } = useAuthStore();
  const addToComparison = useComparisonStore((state) => state.addToComparison);
  
  const [alert, setAlert] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState(null);

  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const discountApplied = appliedCoupon ? calculateDiscount(appliedCoupon, subtotal) : 0;
  const isAllFreeDelivery = cart.length > 0 && cart.every(item => item.isFreeDelivery || Number(item.deliveryFee) === 0);
  const maxItemDeliveryFee = cart.length > 0 ? Math.max(0, ...cart.map(item => item.isFreeDelivery ? 0 : (item.deliveryFee != null ? Number(item.deliveryFee) : 350))) : 0;
  const shipping = isAllFreeDelivery ? 0 : maxItemDeliveryFee;
  const totalVat = Math.round(cart.reduce((sum, item) => sum + (item.price * item.quantity * ((item.vatRate || 0) / 100)), 0));
  const total = Math.max(0, subtotal - discountApplied + totalVat + shipping);
  const freeShippingThreshold = 10000;
  const freeShippingRemaining = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  const handleRemove = (productId) => {
    removeFromCart(productId);
    setSelectedItems((prev) => prev.filter((id) => id !== productId));
    setAlert({ type: 'info', message: 'Item removed from your cart' });
  };

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemove(productId);
    } else {
      updateQuantity(productId, newQuantity);
    }
  };

  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to remove all items from your cart?')) {
      clearCart();
      setSelectedItems([]);
      removeCoupon();
      setCouponFeedback(null);
      setAlert({ type: 'success', message: 'Shopping cart cleared' });
    }
  };

  const handleSelectItem = (productId) => {
    setSelectedItems((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleSelectAll = () => {
    if (selectedItems.length === cart.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(cart.map((item) => item.id));
    }
  };

  const handleCompareSelected = () => {
    if (selectedItems.length === 0) {
      setAlert({ type: 'warning', message: 'Please select items to compare' });
      return;
    }
    const itemsToCompare = cart.filter((item) => selectedItems.includes(item.id));
    let addedCount = 0;
    let hitLimit = false;

    itemsToCompare.forEach((item) => {
      const res = addToComparison(item);
      if (res?.success) addedCount++;
      if (res?.reason === 'MAX_REACHED') hitLimit = true;
    });

    if (hitLimit && addedCount === 0) {
      setAlert({ type: 'warning', message: 'Comparison is available for a maximum of 3 items' });
    } else if (addedCount > 0) {
      setAlert({ type: 'success', message: `Added ${addedCount} item(s) to comparison` + (hitLimit ? ' (Maximum 3 items reached)' : '') });
    }
  };

  const handleApplyCoupon = (e) => {
    e?.preventDefault();
    if (!couponInput.trim()) {
      setCouponFeedback({ type: 'error', message: 'Please enter a coupon code.' });
      return;
    }
    const result = validateCoupon(couponInput, subtotal);
    if (result.valid) {
      setAppliedCoupon(result.coupon);
      setCouponFeedback({ type: 'success', message: result.message });
      setCouponInput('');
    } else {
      setCouponFeedback({ type: 'error', message: result.message });
    }
  };

  const handleApplyQuickCoupon = (code) => {
    const result = validateCoupon(code, subtotal);
    if (result.valid) {
      setAppliedCoupon(result.coupon);
      setCouponFeedback({ type: 'success', message: result.message });
      setCouponInput('');
    } else {
      setCouponFeedback({ type: 'error', message: result.message });
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setCouponFeedback({ type: 'info', message: 'Coupon removed.' });
  };

  return (
    <Layout>
      <div className="bg-slate-50/60 dark:bg-slate-950 min-h-screen py-4 sm:py-8 px-3 sm:px-6 transition-colors">
        <div className="max-w-7xl mx-auto">
          
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-4 sm:mb-6 font-medium">
            <Link to="/" className="hover:text-blue-600">Home</Link>
            <span>/</span>
            <span className="text-slate-800 dark:text-slate-200 font-bold">Shopping Cart</span>
          </div>

          {/* Cart Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 sm:mb-8">
            <div>
              <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
                Your Shopping Cart
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1">
                {cart.length} {cart.length === 1 ? 'item' : 'items'} in your cart • Original NVSHOP.LK Accessories
              </p>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100/70 dark:hover:bg-blue-900/60 px-3.5 py-2 rounded-xl transition-all self-start sm:self-auto"
            >
              <ArrowLeft className="w-4 h-4" /> Continue Shopping
            </Link>
          </div>

          {/* Alert Toast */}
          {alert && (
            <div className="mb-4 sm:mb-6">
              <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
            </div>
          )}

          {cart.length === 0 ? (
            /* EMPTY CART STATE (Exact NVSHOP Style) */
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-12 text-center max-w-xl mx-auto shadow-sm my-8">
              <div className="w-20 h-20 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                <ShoppingBag className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Your Shopping Cart is Empty</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 max-w-sm mx-auto">
                Explore our authentic collection of Anker, UGREEN, Baseus chargers, power banks, earphones, and phone protection.
              </p>
              <Link
                to="/products"
                className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm inline-flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all"
              >
                Browse All Products <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            /* ACTIVE CART GRID (2 Columns) */
            <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              
              {/* Left 8 Cols: Items List & Free Shipping Banner */}
              <div className="lg:col-span-8 space-y-3 sm:space-y-4">
                
                {/* Free Delivery Target Progress Banner */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-2.5 sm:space-y-3">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                    <span className="flex items-center gap-1.5 sm:gap-2 text-slate-800 dark:text-slate-200 text-[11px] sm:text-sm">
                      <Truck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      {freeShippingRemaining === 0 ? (
                        <span className="text-emerald-600 dark:text-emerald-400">🎉 Congratulations! You unlocked Free Delivery!</span>
                      ) : (
                        <span>Add <strong className="text-blue-600 dark:text-blue-400">Rs. {freeShippingRemaining.toLocaleString()}</strong> for Free Delivery!</span>
                      )}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{freeShippingProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 sm:h-2.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        freeShippingRemaining === 0 ? 'bg-emerald-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${freeShippingProgress}%` }}
                    />
                  </div>
                </div>

                {/* Cart Action Header (Select All & Bulk Compare) */}
                <div className="bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedItems.length === cart.length && cart.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                    />
                    <span>Select All ({cart.length})</span>
                  </label>

                  <div className="flex items-center gap-2.5 sm:gap-3">
                    {selectedItems.length > 0 && (
                      <button
                        onClick={handleCompareSelected}
                        className="font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1"
                      >
                        <Scale className="w-3.5 h-3.5" /> Compare ({selectedItems.length})
                      </button>
                    )}

                    <button
                      onClick={handleClearCart}
                      className="text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Clear Cart
                    </button>
                  </div>
                </div>

                {/* List of Cart Items */}
                <div className="space-y-3">
                  {cart.map((item) => (
                    <CartItem
                      key={item.id}
                      item={item}
                      onQuantityChange={handleQuantityChange}
                      onRemove={handleRemove}
                      isSelected={selectedItems.includes(item.id)}
                      onSelectChange={() => handleSelectItem(item.id)}
                    />
                  ))}
                </div>

              </div>

              {/* Right 4 Cols: Order Summary, Coupon & Checkout Action */}
              <div className="lg:col-span-4 space-y-4 sticky top-24">
                
                <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4 sm:space-y-5">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">Order Summary</h3>

                  {/* Pricing Breakdown */}
                  <div className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between">
                      <span>Items Subtotal</span>
                      <span className="font-bold text-slate-900 dark:text-white font-sans">Rs. {subtotal.toLocaleString()}</span>
                    </div>

                    {discountApplied > 0 && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                        <span className="flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5" />
                          <span>Discount ({appliedCoupon?.code})</span>
                        </span>
                        <span>-Rs. {discountApplied.toLocaleString()}</span>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <span>Value Added Tax (VAT)</span>
                      <span className="font-bold font-sans text-indigo-900 dark:text-indigo-300">
                        {totalVat > 0 ? (
                          `Rs. ${totalVat.toLocaleString()}`
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs">Rs. 0 (0%)</span>
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span>Islandwide Delivery</span>
                      <span className="font-bold font-sans">
                        {shipping === 0 ? (
                          <span className="text-emerald-600 dark:text-emerald-400 uppercase font-black text-xs">FREE</span>
                        ) : (
                          `Rs. ${shipping.toLocaleString()}`
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Total Due */}
                  <div className="flex justify-between items-baseline pt-1">
                    <div>
                      <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Total Amount</p>
                      <p className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white font-sans">
                        Rs. {total.toLocaleString()}
                      </p>
                    </div>
                    <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 dark:text-slate-500">LKR (Taxes incl.)</span>
                  </div>

                  {/* Promo Code / Coupon Section */}
                  <div className="space-y-2 pt-1">
                    {appliedCoupon ? (
                      <div className="p-3 bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl flex items-center justify-between gap-2 transition-all">
                        <div className="flex items-center gap-2 min-w-0">
                          <Tag className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono font-bold text-xs uppercase text-emerald-900 dark:text-emerald-200">{appliedCoupon.code}</span>
                              <span className="text-[10px] bg-emerald-200/80 dark:bg-emerald-800/60 text-emerald-800 dark:text-emerald-200 px-1.5 py-0.5 rounded font-bold">
                                {appliedCoupon.type === 'percentage' ? `${appliedCoupon.value}% OFF` : `Rs. ${appliedCoupon.value.toLocaleString()} OFF`}
                              </span>
                            </div>
                            {discountApplied > 0 ? (
                              <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                                Saved Rs. {discountApplied.toLocaleString()}
                              </p>
                            ) : (
                              <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                                Min spend of Rs. {appliedCoupon.minSpend.toLocaleString()} required
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="text-xs font-bold text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 px-2 py-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex items-center gap-1 shrink-0"
                          title="Remove coupon"
                        >
                          <X className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyCoupon} className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={couponInput}
                            onChange={(e) => {
                              setCouponInput(e.target.value.toUpperCase());
                              if (couponFeedback) setCouponFeedback(null);
                            }}
                            placeholder="Promo Code (e.g. NVNEW10)"
                            className="w-full pl-8 sm:pl-9 pr-3 py-2 sm:py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:border-blue-600 focus:outline-none bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 uppercase font-mono tracking-wider"
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-3.5 sm:px-4 py-2 sm:py-2.5 bg-slate-900 dark:bg-primary hover:bg-black dark:hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-all active:scale-95 shrink-0"
                        >
                          Apply
                        </button>
                      </form>
                    )}

                    {/* Coupon feedback alert */}
                    {couponFeedback && (
                      <div
                        className={`p-2.5 rounded-xl text-xs flex items-center justify-between gap-2 border transition-all ${
                          couponFeedback.type === 'success'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
                            : couponFeedback.type === 'error'
                            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-300'
                            : 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/60 text-blue-800 dark:text-blue-300'
                        }`}
                      >
                        <span>{couponFeedback.message}</span>
                        <button
                          type="button"
                          onClick={() => setCouponFeedback(null)}
                          className="text-xs opacity-70 hover:opacity-100 font-bold ml-1"
                        >
                          ✕
                        </button>
                      </div>
                    )}

                    {/* Available Offers Quick Chips */}
                    {!appliedCoupon && (
                      <div className="pt-0.5">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                          Available Coupons:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {AVAILABLE_COUPONS.map((c) => (
                            <button
                              key={c.code}
                              type="button"
                              onClick={() => handleApplyQuickCoupon(c.code)}
                              className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-dashed border-slate-300 dark:border-slate-700 rounded text-[10px] font-mono font-semibold transition-colors"
                              title={c.description}
                            >
                              {c.code}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Checkout Button */}
                  <div className="space-y-2 pt-1">
                    <Link
                      to="/checkout"
                      className="w-full py-3.5 sm:py-4 bg-[#111827] dark:bg-primary hover:bg-black dark:hover:bg-primary-hover text-white font-bold text-xs sm:text-sm rounded-xl sm:rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 group active:scale-95"
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <Link
                      to="/products"
                      className="w-full py-2.5 sm:py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl text-center block transition-all border border-transparent dark:border-slate-700/60"
                    >
                      Add More Products
                    </Link>
                  </div>

                </div>

                {/* Trust & Guarantee Box */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2.5 sm:space-y-3 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2 sm:gap-2.5 font-bold text-slate-800 dark:text-slate-200">
                    <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>100% Genuine Branded Warranty</span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 font-bold text-slate-800 dark:text-slate-200">
                    <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Cash on Delivery (Islandwide 1-3 Days)</span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 font-bold text-slate-800 dark:text-slate-200">
                    <Store className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>Showroom: 185/1/2B New Road, Ambalangoda</span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 font-bold text-slate-800 dark:text-slate-200">
                    <Phone className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Hotline: +94 76 989 0079 (Open 7 Days)</span>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>
      </div>
    </Layout>
  );
}
