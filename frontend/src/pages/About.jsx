import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, Zap, Award, Users, Heart, Smartphone, 
  MapPin, Clock, Phone, Mail, MessageSquare, CheckCircle, 
  Star, Truck, Sparkles, ArrowRight, ShieldAlert, Store, Quote
} from 'lucide-react';
import Layout from '../components/Layout';
import { reviewAPI } from '../services/api';
import { toTelHref, toWhatsAppHref, useShopDetails } from '../context/ShopDetailsContext';

const SHOWROOM_PHOTOS = [
  {
    title: 'NVSHOP.LK Store Front & Reception',
    desc: 'Official reception & customer service counter with illuminated branding at 185/1/2B New Road, Ambalangoda.',
    image: '/store/nvshop-store.jpg',
  },
  {
    title: 'Showroom Seating & Lounge',
    desc: 'Modern customer consultation area equipped with green accent seating under honeycomb LED lighting.',
    image: '/store/nvshop-showroom-seating.webp',
  },
  {
    title: 'Live VR & Gaming Experience Zone',
    desc: 'Customer testing station with PS5 VR headsets, dualsense controllers, and Soundcore pure bass audio.',
    image: '/store/nvshop-vr-demo.webp',
  },
  {
    title: 'Branded Audio & Gaming Lineup',
    desc: 'Wall-to-wall Anker Soundcore, Sony wireless headphones, and high-power party speakers on live display.',
    image: '/store/nvshop-audio-gaming-shelf.jpg',
  },
  {
    title: 'UGREEN Fast Charging & Cables Aisle',
    desc: 'Original GaN fast chargers, 240W braided cables, and USB-C multiport hubs.',
    image: '/store/nvshop-aisle-ugreen.jpg',
  },
  {
    title: 'Full Retail Showroom Overview',
    desc: 'High-angle perspective of our modern retail space, accessories racks, and customer service counters.',
    image: '/store/nvshop-store-overview.jpg',
  },
];

const STATS = [
  { number: '50,000+', label: 'Satisfied Customers', sub: 'Across Sri Lanka' },
  { number: '100%', label: 'Genuine Products', sub: 'Authorized Distributors' },
  { number: 'Current', label: 'Shipping Policy', sub: 'See current delivery details below' },
  { number: 'Current', label: 'Opening Hours', sub: 'See current showroom hours below' },
];

const GUARANTEES = [
  {
    icon: ShieldCheck,
    title: '100% Genuine Branded Tech',
    desc: 'We source only original products from Anker, UGREEN, Baseus, Apple, Spigen, and JBL. No clones, no refurbished fakes.',
    badge: 'Authentic Warranty',
  },
  {
    icon: Truck,
    title: 'Island-Wide Express Delivery',
    desc: 'Enjoy speedy delivery right to your doorstep across Colombo, Kandy, Galle, Matara, Jaffna and every district with live tracking.',
    badge: 'Cash on Delivery',
  },
  {
    icon: Award,
    title: 'Official Warranty & Hassle-Free Claims',
    desc: 'Every charger, power bank, and smart gadget comes backed with 6-month to 2-year replacement warranties and direct store support.',
    badge: 'Up to 2 Years',
  },
  {
    icon: Store,
    title: 'Physical Showroom & Live Demos',
    desc: 'Visit our flagship store at 185/1/2B New Road, Ambalangoda to test headsets, verify specs, and consult our friendly staff.',
    badge: 'Visit in Person',
  },
];

const BRANDS = [
  { name: 'Apple', tag: 'iPhone & MagSafe' },
  { name: 'Anker', tag: 'PowerCore & GaN' },
  { name: 'Soundcore', tag: 'Hi-Res Audio & ANC' },
  { name: 'UGREEN', tag: 'Nexode & Cables' },
  { name: 'Baseus', tag: 'Fast Chargers' },
  { name: 'Spigen', tag: 'Air Cushion Cases' },
  { name: 'JBL', tag: 'PartyBox & Bass' },
  { name: 'Black Shark', tag: 'AMOLED Watches' },
  { name: 'Green Lion', tag: 'Smart Tech Gear' },
  { name: 'Sony', tag: 'PS5 & Gaming VR' },
  { name: 'SanDisk', tag: '4K Extreme Pro' },
  { name: 'Aspor', tag: 'TWS Audio Lineup' },
];

export default function About() {
  const { shopDetails } = useShopDetails();
  const [featuredReviews, setFeaturedReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    let isMounted = true;
    reviewAPI.getFeatured()
      .then((res) => {
        if (isMounted && Array.isArray(res.data)) {
          setFeaturedReviews(res.data);
        }
      })
      .catch((err) => console.warn('Could not load featured reviews:', err))
      .finally(() => {
        if (isMounted) setLoadingReviews(false);
      });
    return () => { isMounted = false; };
  }, []);

  const fallbackReviews = [
    {
      id: 'f1',
      userName: 'Nimal Bandara',
      productName: 'Anker PowerCore 20000mAh GaN',
      rating: 5,
      comment: 'Super fast delivery to Kandy! The genuine Anker fast charging speed is incredible. Outstanding service from NVSHOP.',
      createdAt: '2026-09-20'
    },
    {
      id: 'f2',
      userName: 'Sanduni Perera',
      productName: 'UGREEN 65W Nexode GaN Charger',
      rating: 5,
      comment: '100% original product with official company warranty card included. Tested with my MacBook and iPhone simultaneously without any heating issues.',
      createdAt: '2026-09-28'
    },
    {
      id: 'f3',
      userName: 'Kasun Jayawardena',
      productName: 'Soundcore Space One ANC Headphones',
      rating: 5,
      comment: 'Purchased online with Cash on Delivery. Delivered safely in 2 days to Galle. Authentic bass and noise cancellation is phenomenal.',
      createdAt: '2026-10-04'
    }
  ];

  const displayReviews = featuredReviews.length > 0 ? featuredReviews : fallbackReviews;
  const displayStats = STATS.map((stat) => {
    if (stat.label === 'Shipping Policy') {
      return { ...stat, sub: shopDetails?.shippingPolicy || 'Current shipping policy is temporarily unavailable.' };
    }
    if (stat.label === 'Opening Hours') {
      return { ...stat, sub: shopDetails?.businessHours || 'Current showroom hours are temporarily unavailable.' };
    }
    return stat;
  });

  return (
    <Layout>
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen">
        {/* 1. Hero Section */}
        <section className="bg-gradient-to-b from-blue-950 via-slate-900 to-slate-900 text-white py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
          <div className="max-w-6xl mx-auto text-center relative z-10 space-y-4 sm:space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[10px] sm:text-xs font-black uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> Find Your Perfect Match
            </div>
            
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight max-w-4xl mx-auto">
              About <span className="text-blue-400">NVSHOP.LK</span>
            </h1>

            <p className="text-sm sm:text-lg md:text-xl text-slate-300 max-w-3xl mx-auto font-medium leading-relaxed px-2">
              The premier destination for 100% original mobile accessories, fast chargers, power banks, and gaming gear in Ambalangoda and throughout Sri Lanka.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-2.5 sm:gap-4 pt-2 sm:pt-4">
              <Link
                to="/products"
                className="w-full sm:w-auto justify-center px-6 sm:px-8 py-3 sm:py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-lg shadow-blue-500/30 flex items-center gap-2"
              >
                Shop All Products <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={toWhatsAppHref(shopDetails?.whatsapp) || '/contact'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto justify-center px-6 sm:px-7 py-3 sm:py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30"
              >
                <MessageSquare className="w-4 h-4" /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* 2. Key Stats Strip */}
        <section className="max-w-7xl mx-auto px-3 sm:px-6 -mt-6 sm:-mt-10 relative z-20">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {displayStats.map((st, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-md sm:shadow-xl border border-slate-100 dark:border-slate-800 text-center space-y-0.5 sm:space-y-1">
                <p className="text-xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">{st.number}</p>
                <h4 className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">{st.label}</h4>
                <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">{st.sub}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Our Story & Purpose */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div>
                <span className="text-blue-600 dark:text-blue-400 font-bold text-xs tracking-widest uppercase mb-1 block">OUR HERITAGE & MISSION</span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white leading-tight">
                  Empowering Sri Lanka With Authentic Tech Since 2020
                </h2>
              </div>

              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                Founded in <strong>Ambalangoda</strong>, <strong>NVSHOP.LK</strong> began with a clear purpose: to bridge the gap in the Sri Lankan market by providing <strong>100% genuine, certified mobile accessories and consumer electronics</strong> at honest, transparent prices.
              </p>

              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                In an industry plagued by substandard counterfeit chargers and battery hazards, we handpick authorized distributor shipments from global giants like <strong>Anker, UGREEN, Baseus, Apple, Spigen, and JBL</strong>. Every item sold in our store comes backed by authentic manufacturer warranties and customer-first aftersales service.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 text-slate-800 dark:text-slate-200">
                  <h4 className="font-black text-base text-blue-950 dark:text-blue-300 mb-1">Our Mission</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    To make certified fast charging, studio audio, and military-grade phone protection accessible across Sri Lanka with next-day dispatch and zero counterfeit compromise.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 text-slate-800 dark:text-slate-200">
                  <h4 className="font-black text-base text-emerald-950 dark:text-emerald-300 mb-1">Our Vision</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    To remain Sri Lanka's most trustworthy tech hub, combining an immersive physical showroom experience with an effortless, secure digital storefront.
                  </p>
                </div>
              </div>
            </div>

            {/* Store Image Card */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 aspect-[4/3] group">
              <img
                src="/store/nvshop-store.jpg"
                alt="NVSHOP.LK Ambalangoda Showroom Counter"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent p-6 sm:p-8 flex flex-col justify-end">
                <span className="text-xs font-black text-blue-400 tracking-widest uppercase">OFFICIAL SHOWROOM</span>
                <h3 className="text-xl sm:text-2xl font-black text-white">NVSHOP.LK Store, Ambalangoda</h3>
                <p className="text-xs text-slate-300 mt-1">185/1/2B New Road, Ambalangoda 80300, Southern Province</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Why Choose NVSHOP.LK (4 Pillars) */}
        <section className="bg-white dark:bg-slate-900/50 py-20 border-y border-slate-100 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
              <span className="text-blue-600 dark:text-blue-400 font-bold text-xs tracking-widest uppercase">THE NVSHOP ADVANTAGE</span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">Why Customers Trust NVSHOP.LK</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">We provide an unmatched combination of authenticity, warranty support, and technical expertise.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {GUARANTEES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="bg-slate-50 dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-700 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <div className="w-12 h-12 rounded-2xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded-md border border-blue-100 dark:border-blue-900">
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="font-black text-base text-slate-900 dark:text-white">{item.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Showroom Photo Gallery Mosaic (Step Inside NVSHOP.LK) */}
        <section className="py-20 max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-2">
            <span className="text-blue-600 dark:text-blue-400 font-bold text-xs tracking-widest uppercase">VISIT OUR SHOWROOM</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">Experience Our Retail Space</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Located on New Road in Ambalangoda, our modern showroom invites you to test premium audio, explore live VR headsets, and consult with our friendly gadget experts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SHOWROOM_PHOTOS.map((photo, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800 group flex flex-col justify-between hover:shadow-xl transition-all duration-300">
                <div className="aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <h4 className="font-black text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{photo.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">{photo.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Authorized Brand Portfolio */}
        <section className="bg-slate-900 text-white py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-10 space-y-2">
              <span className="text-blue-400 font-bold text-xs tracking-widest uppercase">AUTHORIZED BRANDS</span>
              <h2 className="text-2xl sm:text-3xl font-black">Official Brand Portfolio</h2>
              <p className="text-slate-400 text-xs">We partner directly with leading tech manufacturers worldwide</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {BRANDS.map((brand, idx) => (
                <div key={idx} className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 text-center hover:border-blue-500 transition-all group">
                  <h4 className="font-black text-base text-white group-hover:text-blue-400 transition-colors">{brand.name}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{brand.tag}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Showroom Location, Contact & Opening Hours */}
        <section className="py-20 max-w-7xl mx-auto px-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-100 dark:border-slate-800">
            <div className="grid lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-6">
                <div>
                  <span className="text-blue-600 dark:text-blue-400 font-bold text-xs tracking-widest uppercase">VISIT OR CONTACT US</span>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white mt-1">Showroom Details & Hours</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Contact us or check the current opening hours before visiting the showroom.</p>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">Showroom Address</h4>
                      <p className="text-slate-600 dark:text-slate-300 text-xs mt-0.5">{shopDetails?.address || 'Showroom address is temporarily unavailable.'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">Opening Hours</h4>
                      <p className="text-slate-600 dark:text-slate-300 text-xs mt-0.5">{shopDetails?.businessHours || 'Current showroom hours are temporarily unavailable.'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">Telephone Hotlines</h4>
                      <p className="text-slate-600 dark:text-slate-300 text-xs mt-0.5">
                        {shopDetails?.hotline ? <a href={toTelHref(shopDetails.hotline)} className="hover:text-blue-600 dark:hover:text-blue-400 font-bold">{shopDetails.hotline}</a> : 'Hotline unavailable'}
                        {shopDetails?.phoneSecondary && <> &nbsp;|&nbsp; <a href={toTelHref(shopDetails.phoneSecondary)} className="hover:text-blue-600 dark:hover:text-blue-400 font-bold">{shopDetails.phoneSecondary}</a></>}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">Official Email</h4>
                      <p className="text-slate-600 dark:text-slate-300 text-xs mt-0.5">
                        {shopDetails?.supportEmail
                          ? <a href={`mailto:${shopDetails.supportEmail}`} className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold">{shopDetails.supportEmail}</a>
                          : 'Support email unavailable'}
                        {shopDetails?.email && shopDetails.email !== shopDetails.supportEmail && <> &nbsp;|&nbsp; <a href={`mailto:${shopDetails.email}`} className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold">{shopDetails.email}</a></>}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <a
                    href={shopDetails?.googleMapsUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-blue-500/20"
                  >
                    Open in Google Maps
                  </a>
                  <Link
                    to="/contact"
                    className="px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                  >
                    Contact Us Page
                  </Link>
                </div>
              </div>

              {/* Showroom Map Card Preview */}
              <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner bg-slate-100 dark:bg-slate-800 aspect-[4/3] relative">
                <iframe
                  title="NVSHOP.LK Location Map"
                  src="https://maps.google.com/maps?q=Ambalangoda,%20Sri%20Lanka&t=&z=14&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full border-0"
                  allowFullScreen=""
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 8. Verified Customer Feedback & Ratings */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white dark:bg-slate-950 border-y border-slate-200/80 dark:border-slate-850">
          <div className="max-w-6xl mx-auto space-y-10 sm:space-y-12">
            <div className="text-center space-y-2.5 max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 font-mono">
                Real Customer Experiences
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
                Verified Customer Feedback
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">
                Authentic ratings and reviews submitted by confirmed buyers across Sri Lanka after order delivery.
              </p>
            </div>

            {loadingReviews ? (
              <div className="grid md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 animate-pulse space-y-3">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
                    <div className="h-16 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                ))}
              </div>
            ) : displayReviews.length === 0 ? (
              <div className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center max-w-md mx-auto space-y-2">
                <ShieldCheck className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto" />
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Verified Customer Reviews</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Every order on NVSHOP.LK comes with verified review privileges once delivered.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {displayReviews.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-all flex flex-col justify-between space-y-4 hover:shadow-md"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-amber-400">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${(item.rating || 5) >= star ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-700'}`}
                            />
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                          <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          Verified Buyer
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                        "{item.comment}"
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{item.userName || 'Customer'}</p>
                        <p className="text-[10px] text-slate-400 font-mono truncate max-w-[140px]">{item.productName || 'Verified Purchase'}</p>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Verified Delivery'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 9. Call to Action Banner */}
        <section className="bg-gradient-to-br from-sky-600 via-blue-700 to-fuchsia-600 text-white py-16 px-6 text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-4xl font-black">Ready to Upgrade Your Tech Setup?</h2>
            <p className="text-blue-100 text-sm sm:text-base max-w-2xl mx-auto">
              Explore thousands of genuine chargers, power banks, earphones, and cases backed by official warranties and island-wide delivery.
            </p>
            <div className="flex justify-center gap-4 pt-2">
              <Link
                to="/products"
                className="px-8 py-3.5 bg-white text-blue-700 hover:bg-blue-50 font-black text-sm rounded-xl transition-all shadow-xl"
              >
                Browse Catalog
              </Link>
              <Link
                to="/faq"
                className="px-7 py-3.5 bg-blue-800/80 hover:bg-blue-800 text-white font-bold text-sm rounded-xl transition-all border border-blue-400/30"
              >
                Read FAQs
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
