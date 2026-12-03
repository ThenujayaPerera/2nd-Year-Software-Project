import { Truck } from 'lucide-react';
import Layout from '../components/Layout';
import { useShopDetails } from '../context/ShopDetailsContext';

export default function ShippingInfo() {
  const { shopDetails, loading, error } = useShopDetails();
  return (
    <Layout>
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-8 sm:py-16 px-3 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 sm:mb-14">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 mb-3 sm:mb-6">
              <Truck className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-2 sm:mb-4">
              Shipping & Islandwide Delivery
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-lg max-w-xl mx-auto px-2">
              Review the current delivery terms for NVSHOP.LK orders.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-10 border border-slate-100 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-3">Current delivery policy</h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed" role="status">
              {shopDetails?.shippingPolicy || (loading
                ? 'Loading the current delivery policy…'
                : error
                  ? 'The current delivery policy is temporarily unavailable.'
                  : 'The current delivery policy is temporarily unavailable.')}
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
