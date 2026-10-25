import { Truck, Clock, ShieldCheck, MapPin, PackageCheck } from 'lucide-react';
import Layout from '../components/Layout';

export default function ShippingInfo() {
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
              Fast, reliable delivery across Sri Lanka with real-time tracking and Cash on Delivery options.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6 sm:space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
              <div className="p-4 sm:p-6 rounded-2xl bg-blue-50/50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 text-center">
                <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2 sm:mb-3" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base mb-0.5 sm:mb-1">1-3 Working Days</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Express delivery across Sri Lanka</p>
              </div>

              <div className="p-4 sm:p-6 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 text-center">
                <PackageCheck className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2 sm:mb-3" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base mb-0.5 sm:mb-1">Free Delivery</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">On orders over LKR 10,000</p>
              </div>

              <div className="p-4 sm:p-6 rounded-2xl bg-purple-50/50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/60 text-center">
                <ShieldCheck className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600 dark:text-purple-400 mx-auto mb-2 sm:mb-3" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base mb-0.5 sm:mb-1">Safe Packaging</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Sealed tamper-proof box</p>
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4 text-slate-600 dark:text-slate-300 text-xs sm:text-base leading-relaxed pt-4 border-t border-slate-100 dark:border-slate-800">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">Delivery Options & Rates</h2>
              <p>
                NVSHOP.LK partners with top courier services to ensure your mobile accessories arrive safely and quickly. Orders placed before 2:00 PM are dispatched on the same business day.
              </p>
              <ul className="list-disc pl-5 sm:pl-6 space-y-1.5 sm:space-y-2 text-slate-700 dark:text-slate-300">
                <li><strong>Western & Southern Province:</strong> 1 - 2 business days.</li>
                <li><strong>All Other Provinces:</strong> 2 - 3 business days.</li>
                <li><strong>Standard Shipping Fee:</strong> LKR 350 flat rate (FREE for orders over LKR 10,000).</li>
                <li><strong>Cash on Delivery (COD):</strong> Available island-wide.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
