import { useState } from 'react';
import { HelpCircle, ChevronDown, ShieldCheck, Truck, CreditCard, RefreshCw, MessageSquare } from 'lucide-react';
import Layout from '../components/Layout';
import { Link } from 'react-router-dom';
import { toWhatsAppHref, useShopDetails } from '../context/ShopDetailsContext';

export default function Faq() {
  const { shopDetails } = useShopDetails();
  const [openIdx, setOpenIdx] = useState('0-0');
  const policyUnavailable = 'Current policy information is temporarily unavailable.';
  const FAQS = [
    {
      category: 'Products & Authenticity',
      icon: ShieldCheck,
      questions: [
        {
          q: 'Are all products on NVSHOP.LK 100% original and genuine?',
          a: shopDetails?.description || 'Please contact customer support for product information.',
        },
        {
          q: 'How does warranty coverage work?',
          a: shopDetails?.warrantyPolicy || policyUnavailable,
        },
      ],
    },
    {
      category: 'Shipping & Islandwide Delivery',
      icon: Truck,
      questions: [
        {
          q: 'How does island-wide delivery work?',
          a: shopDetails?.shippingPolicy || policyUnavailable,
        },
        {
          q: 'Can I choose Cash on Delivery (COD)?',
          a: shopDetails?.shippingPolicy || policyUnavailable,
        },
      ],
    },
    {
      category: 'Payment Methods',
      icon: CreditCard,
      questions: [
        {
          q: 'What payment options do you accept?',
          a: shopDetails?.paymentMethods || policyUnavailable,
        },
      ],
    },
    {
      category: 'Returns & Exchange Policy',
      icon: RefreshCw,
      questions: [
        {
          q: 'What is your return & replacement policy?',
          a: shopDetails?.returnPolicy || policyUnavailable,
        },
      ],
    },
  ];

  const toggleAccordion = (idxStr) => {
    setOpenIdx(openIdx === idxStr ? null : idxStr);
  };

  return (
    <Layout>
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-8 sm:py-16 px-3 sm:px-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8 sm:mb-14">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 mb-3 sm:mb-6">
              <HelpCircle className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-2 sm:mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-lg max-w-xl mx-auto px-2">
              Everything you need to know about shopping, shipping, original warranties, and payments at NVSHOP.LK.
            </p>
          </div>

          {/* FAQ Categories & Questions */}
          <div className="space-y-6 sm:space-y-10">
            {FAQS.map((cat, catIdx) => (
              <div key={catIdx} className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-100 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-2.5 sm:gap-3 mb-4 sm:mb-6 border-b border-slate-100 dark:border-slate-800 pb-3 sm:pb-4">
                  <div className="p-2 sm:p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                    <cat.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <h2 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white">{cat.category}</h2>
                </div>

                <div className="space-y-3 sm:space-y-4">
                  {cat.questions.map((faq, qIdx) => {
                    const uniqueId = `${catIdx}-${qIdx}`;
                    const isOpen = openIdx === uniqueId;

                    return (
                      <div 
                        key={qIdx}
                        className="border border-slate-100 dark:border-slate-800 rounded-xl sm:rounded-2xl overflow-hidden transition-all duration-300"
                      >
                        <button
                          onClick={() => toggleAccordion(uniqueId)}
                          className="w-full p-3.5 sm:p-5 text-left font-bold text-slate-800 dark:text-slate-200 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <span className="text-xs sm:text-base md:text-lg pr-3">{faq.q}</span>
                          <ChevronDown 
                            className={`w-4 h-4 sm:w-5 sm:h-5 text-slate-400 shrink-0 transition-transform duration-300 ${
                              isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                            }`} 
                          />
                        </button>

                        {isOpen && (
                          <div className="p-3.5 sm:p-5 pt-2 text-slate-600 dark:text-slate-300 text-xs sm:text-sm md:text-base leading-relaxed bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Need More Help Box */}
          <div className="mt-8 sm:mt-16 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-white text-center shadow-xl">
            <h3 className="text-xl sm:text-3xl font-black mb-2 sm:mb-3">Still have questions?</h3>
            <p className="text-blue-100 text-xs sm:text-sm mb-5 sm:mb-8 max-w-md mx-auto">
              Our customer support team is available on WhatsApp to assist you with order inquiries and tech recommendations.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <a
                href={toWhatsAppHref(shopDetails?.whatsapp) || '/contact'}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white text-slate-900 px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 text-xs sm:text-base"
              >
                <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" /> WhatsApp Support
              </a>
              <Link
                to="/contact"
                className="bg-blue-700/60 hover:bg-blue-700 text-white border border-white/20 px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold transition-colors text-xs sm:text-base"
              >
                Contact Us Page
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
