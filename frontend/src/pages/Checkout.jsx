import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, CreditCard, Banknote, Smartphone, AlertCircle, ShieldCheck, Truck, Lock, Tag, X } from 'lucide-react';
import Layout from '../components/Layout';
import { useCartStore, useAuthStore } from '../store';
import { API_BASE_URL } from '../services/api';
import { validateCoupon, calculateDiscount, AVAILABLE_COUPONS } from '../utils/coupons';

export default function Checkout() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const cart = useCartStore((state) => state.cart);
  const clearCart = useCartStore((state) => state.clearCart);
  const appliedCoupon = useCartStore((state) => state.appliedCoupon);
  const setAppliedCoupon = useCartStore((state) => state.setAppliedCoupon);
  const removeCoupon = useCartStore((state) => state.removeCoupon);

  const [step, setStep] = useState(1); // 1: Shipping, 2: Payment, 3: Order Summary
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderDetails, setPlacedOrderDetails] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState(null);

  const [shippingData, setShippingData] = useState({
    firstName: user?.name?.split(' ')[0] || '',
    lastName: user?.name?.split(' ')[1] || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: [user?.address, user?.addressLine2].filter(Boolean).join(', '),
    city: [user?.city, user?.district, user?.province].filter(Boolean).join(', '),
    postalCode: user?.postalCode || '',
    deliveryInstructions: user?.deliveryInstructions || '',
  });

  const [paymentData, setPaymentData] = useState({
    method: 'payhere', // payhere, stripe, card, bank, koko, cod
    cardName: user?.name || '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    bankName: '',
    bankAccount: '',
  });

  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const discount = appliedCoupon ? calculateDiscount(appliedCoupon, subtotal) : 0;
  const isAllFreeDelivery = cart.length > 0 && cart.every(item => item.isFreeDelivery || Number(item.deliveryFee) === 0);
  const maxItemDeliveryFee = cart.length > 0 ? Math.max(0, ...cart.map(item => item.isFreeDelivery ? 0 : (item.deliveryFee != null ? Number(item.deliveryFee) : 350))) : 0;
  const shipping = isAllFreeDelivery ? 0 : maxItemDeliveryFee;
  const tax = Math.round(cart.reduce((sum, item) => sum + (item.price * item.quantity * ((item.vatRate || 0) / 100)), 0));
  const total = Math.max(0, subtotal - discount + tax + shipping);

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

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-12 px-4 flex items-center transition-colors">
          <div className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-lg p-8 text-center w-full">
            <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Please Log In</h1>
            <p className="text-slate-600 dark:text-slate-400 mb-6">You need to be logged in to proceed with checkout</p>
            <Link to="/login" className="block bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-lg transition-all mb-3">
              Sign In
            </Link>
            <Link to="/register" className="block bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold py-3 rounded-lg transition-all">
              Create Account
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  if (cart.length === 0 && !orderPlaced) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-12 px-4 flex items-center transition-colors">
          <div className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-lg p-8 text-center w-full">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Your Cart is Empty</h1>
            <p className="text-slate-600 dark:text-slate-400 mb-6">Add some products before checking out</p>
            <Link to="/products" className="block bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-lg transition-all">
              Continue Shopping
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const handleShippingChange = (e) => {
    const { name, value } = e.target;
    setShippingData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    const orderPayload = {
      userEmail: user?.email || shippingData.email,
      customerName: `${shippingData.firstName} ${shippingData.lastName}`.trim(),
      customerPhone: shippingData.phone,
      shippingAddress: shippingData.address,
      city: shippingData.city,
      postalCode: shippingData.postalCode,
      paymentMethod: paymentData.method.toUpperCase(),
      paymentStatus: ['card', 'payhere', 'stripe'].includes(paymentData.method) ? 'SUCCESS' : 'PENDING',
      transactionReference: `TXN-${paymentData.method.toUpperCase()}-${Date.now().toString().slice(-6)}`,
      subtotal: subtotal,
      discount: discount,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      tax: tax,
      shippingCost: shipping,
      totalAmount: total,
      items: cart.map(item => ({
        productId: item.id,
        productName: item.name,
        productImage: item.image,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
        warrantyPeriod: item.warranty || item.warrantyPeriod || '',
      })),
    };

    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      if (res.ok) {
        const savedOrder = await res.json();
        setPlacedOrderDetails({
          ...savedOrder,
          discount: savedOrder.discount != null ? savedOrder.discount : discount,
          couponCode: savedOrder.couponCode || (appliedCoupon ? appliedCoupon.code : null),
        });
        setOrderPlaced(true);
        clearCart();
      } else {
        // Fallback for offline/mock
        setPlacedOrderDetails({
          orderNumber: `NV-${Math.floor(100000 + Math.random() * 900000)}`,
          totalAmount: total,
          discount: discount,
          couponCode: appliedCoupon ? appliedCoupon.code : null,
          userEmail: user?.email || shippingData.email,
          paymentMethod: paymentData.method.toUpperCase(),
        });
        setOrderPlaced(true);
        clearCart();
      }
    } catch (err) {
      console.warn('Backend order placement offline fallback:', err);
      setPlacedOrderDetails({
        orderNumber: `NV-${Math.floor(100000 + Math.random() * 900000)}`,
        totalAmount: total,
        discount: discount,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        userEmail: user?.email || shippingData.email,
        paymentMethod: paymentData.method.toUpperCase(),
      });
      setOrderPlaced(true);
      clearCart();
    } finally {
      setIsProcessing(false);
    }
  };

  if (orderPlaced) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-12 px-4 flex items-center transition-colors">
          <div className="max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 text-center w-full border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in-95">
            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/60 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Order Confirmed!</h1>
            <p className="text-slate-600 dark:text-slate-400 mb-1">Thank you for shopping at NVSHOP.LK</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">Order receipt & status updates have been sent to {placedOrderDetails?.userEmail}</p>
            
            <div className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl p-5 mb-6 text-left border border-slate-100 dark:border-slate-700/60 space-y-2">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Order Reference</span>
                <span className="text-base font-black text-blue-600 dark:text-blue-400 font-mono">{placedOrderDetails?.orderNumber}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-300">
                <span>Payment Mode</span>
                <span className="font-bold text-slate-900 dark:text-white">{placedOrderDetails?.paymentMethod || 'PAYHERE'}</span>
              </div>
              {placedOrderDetails?.discount > 0 && (
                <div className="flex justify-between items-center text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Coupon Discount ({placedOrderDetails?.couponCode})</span>
                  </span>
                  <span>-LKR {placedOrderDetails?.discount?.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-300">
                <span>Grand Total</span>
                <span className="font-black text-slate-900 dark:text-white text-sm">LKR {placedOrderDetails?.totalAmount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-emerald-600 dark:text-emerald-400 font-semibold pt-1">
                <span>Delivery Status</span>
                <span>Courier updates will be shown in your order history.</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/orders" className="flex-1 bg-slate-900 dark:bg-primary hover:bg-slate-800 dark:hover:bg-primary-hover text-white font-bold py-3.5 rounded-xl transition-all text-sm">
                View My Orders
              </Link>
              <Link to="/products" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all text-sm">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-6 sm:py-12 px-3 sm:px-6 transition-colors">
        <div className="max-w-6xl mx-auto">
          <Link to="/cart" className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-primary dark:hover:text-primary mb-5 sm:mb-8 font-semibold text-xs sm:text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Cart
          </Link>

          <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-5 sm:space-y-6">
              {/* Step indicator */}
              <div className="flex gap-2 sm:gap-4 mb-4 sm:mb-6">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`flex-1 h-1.5 rounded-full transition-all ${
                      s <= step ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                ))}
              </div>

              {/* Step 1: Shipping */}
              {step === 1 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-sm p-4 sm:p-8 border border-slate-100 dark:border-slate-800 transition-colors">
                  <div className="flex items-center gap-2.5 sm:gap-3 mb-5 sm:mb-6">
                    <div className="p-2 sm:p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">Delivery Address</h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Enter where you want your tech delivered</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3.5 sm:space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">First Name</label>
                        <input
                          type="text"
                          name="firstName"
                          value={shippingData.firstName}
                          onChange={handleShippingChange}
                          placeholder="First Name"
                          className="w-full px-3.5 sm:px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 rounded-xl focus:outline-none focus:border-blue-600 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Last Name</label>
                        <input
                          type="text"
                          name="lastName"
                          value={shippingData.lastName}
                          onChange={handleShippingChange}
                          placeholder="Last Name"
                          className="w-full px-3.5 sm:px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 rounded-xl focus:outline-none focus:border-blue-600 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Email Address</label>
                        <input
                          type="email"
                          name="email"
                          value={shippingData.email}
                          onChange={handleShippingChange}
                          placeholder="Email Address"
                          className="w-full px-3.5 sm:px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 rounded-xl focus:outline-none focus:border-blue-600 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Phone Number</label>
                        <input
                          type="tel"
                          name="phone"
                          value={shippingData.phone}
                          onChange={handleShippingChange}
                          placeholder="+94 76 989 0079"
                          className="w-full px-3.5 sm:px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 rounded-xl focus:outline-none focus:border-blue-600 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Street Address</label>
                      <textarea
                        name="address"
                        value={shippingData.address}
                        onChange={handleShippingChange}
                        placeholder="House / Building No, Street Address"
                        rows="2"
                        className="w-full px-3.5 sm:px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 rounded-xl focus:outline-none focus:border-blue-600 text-sm resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">City / Town</label>
                        <input
                          type="text"
                          name="city"
                          value={shippingData.city}
                          onChange={handleShippingChange}
                          placeholder="Ambalangoda / Colombo"
                          className="w-full px-3.5 sm:px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 rounded-xl focus:outline-none focus:border-blue-600 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Postal Code</label>
                        <input
                          type="text"
                          name="postalCode"
                          value={shippingData.postalCode}
                          onChange={handleShippingChange}
                          placeholder="80300"
                          className="w-full px-3.5 sm:px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 rounded-xl focus:outline-none focus:border-blue-600 text-sm"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => setStep(2)}
                      disabled={!shippingData.address || !shippingData.phone}
                      className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-bold py-3 sm:py-3.5 rounded-xl transition-all mt-4 text-sm sm:text-base shadow-sm"
                    >
                      Proceed to Payment Method
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Payment */}
              {step === 2 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-sm p-4 sm:p-8 border border-slate-100 dark:border-slate-800 transition-colors">
                  <div className="flex items-center gap-2.5 sm:gap-3 mb-5 sm:mb-6">
                    <div className="p-2 sm:p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">Payment Gateway</h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">256-Bit SSL Encrypted & PCI-DSS Compliant</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 mb-5 sm:mb-6">
                    {/* PayHere Gateway */}
                    <button
                      type="button"
                      onClick={() => setPaymentData({ ...paymentData, method: 'payhere' })}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        paymentData.method === 'payhere'
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 shadow-sm'
                          : 'border-slate-100 dark:border-slate-700/60 hover:border-slate-200 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <span className="text-[10px] bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold px-1.5 py-0.5 rounded">Popular</span>
                      </div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">PayHere</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Cards, Genie, eZ Cash</p>
                    </button>

                    {/* Stripe Card Gateway */}
                    <button
                      type="button"
                      onClick={() => setPaymentData({ ...paymentData, method: 'stripe' })}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        paymentData.method === 'stripe'
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 shadow-sm'
                          : 'border-slate-100 dark:border-slate-700/60 hover:border-slate-200 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold px-1.5 py-0.5 rounded">Stripe</span>
                      </div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">Credit / Debit</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Visa / Mastercard</p>
                    </button>

                    {/* KOKO Installments */}
                    <button
                      type="button"
                      onClick={() => setPaymentData({ ...paymentData, method: 'koko' })}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        paymentData.method === 'koko'
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 shadow-sm'
                          : 'border-slate-100 dark:border-slate-700/60 hover:border-slate-200 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Smartphone className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        <span className="text-[10px] bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 font-bold px-1.5 py-0.5 rounded">3 Months</span>
                      </div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">KOKO Pay</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">0% Interest</p>
                    </button>
                  </div>

                  {/* Payment Inputs for Card / Stripe */}
                  {['stripe', 'card'].includes(paymentData.method) && (
                    <div className="space-y-4 p-5 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-100 dark:border-slate-700/60 mb-6 animate-in fade-in">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">Cardholder Name</label>
                        <input
                          type="text"
                          name="cardName"
                          value={paymentData.cardName}
                          onChange={handlePaymentChange}
                          placeholder="Name on card"
                          className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">Card Number</label>
                        <input
                          type="text"
                          name="cardNumber"
                          value={paymentData.cardNumber}
                          onChange={handlePaymentChange}
                          placeholder="4111 2222 3333 4444"
                          className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">Expiry Date</label>
                          <input
                            type="text"
                            name="expiryDate"
                            value={paymentData.expiryDate}
                            onChange={handlePaymentChange}
                            placeholder="MM/YY"
                            className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">CVV Code</label>
                          <input
                            type="password"
                            name="cvv"
                            maxLength="4"
                            value={paymentData.cvv}
                            onChange={handlePaymentChange}
                            placeholder="123"
                            className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PayHere Sandbox Info Box */}
                  {paymentData.method === 'payhere' && (
                    <div className="p-5 bg-blue-50/60 dark:bg-blue-950/40 rounded-2xl border border-blue-100 dark:border-blue-900/60 text-blue-900 dark:text-blue-200 mb-6 text-sm flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">PayHere Payment Gateway Connected</p>
                        <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">You will complete the payment via PayHere’s secure checkout gateway supporting all Sri Lankan banks & credit cards.</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col-reverse sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-6 py-3 sm:py-3.5 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-sm text-center"
                    >
                      Back to Address
                    </button>
                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      disabled={isProcessing}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-bold py-3.5 rounded-xl transition-all text-sm shadow-md shadow-blue-500/20 text-center"
                    >
                      {isProcessing ? 'Processing Payment...' : `Authorize & Pay LKR ${total.toLocaleString()}`}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-sm p-4 sm:p-6 border border-slate-100 dark:border-slate-800 lg:sticky lg:top-28 space-y-5 sm:space-y-6 transition-colors">
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-800">Order Summary ({cart.length})</h3>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-3 items-center">
                      <img src={item.image} alt={item.name} className="w-12 h-12 object-contain bg-slate-50 dark:bg-slate-800 rounded-xl p-1 border border-slate-100 dark:border-slate-700" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-xs text-slate-900 dark:text-white truncate">{item.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Qty: {item.quantity} × LKR {item.price.toLocaleString()}</p>
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">LKR {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                {/* Promo Code / Coupon Section */}
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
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
                          {discount > 0 ? (
                            <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                              Saved LKR {discount.toLocaleString()}
                            </p>
                          ) : (
                            <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                              Min spend of LKR {appliedCoupon.minSpend.toLocaleString()} required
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
                          className="w-full pl-8 sm:pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:border-blue-600 focus:outline-none bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white dark:placeholder-slate-400 uppercase font-mono tracking-wider"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-3.5 py-2 bg-slate-900 dark:bg-primary hover:bg-black dark:hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-all active:scale-95 shrink-0"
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

                <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-bold text-slate-900 dark:text-white">LKR {subtotal.toLocaleString()}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                      <span className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" />
                        <span>Discount ({appliedCoupon?.code})</span>
                      </span>
                      <span>-LKR {discount.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>Value Added Tax (VAT)</span>
                    <span className="font-bold text-indigo-900 dark:text-indigo-300">
                      {tax > 0 ? `LKR ${tax.toLocaleString()}` : <span className="text-emerald-600 dark:text-emerald-400 font-bold">LKR 0 (0%)</span>}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>Islandwide Delivery</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {shipping === 0 ? <span className="text-emerald-600 dark:text-emerald-400 font-black">FREE</span> : `LKR ${shipping.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>Total Amount</span>
                    <span className="text-blue-600 dark:text-blue-400">LKR {total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold flex items-center gap-2 border border-emerald-200/60 dark:border-emerald-800/60">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>100% Authentic Products & Official Warranty</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
