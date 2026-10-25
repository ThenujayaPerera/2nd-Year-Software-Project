import { create } from 'zustand';

// Cart Store
export const useCartStore = create((set) => ({
  cart: JSON.parse(localStorage.getItem('cart')) || [],
  appliedCoupon: (() => {
    try {
      const stored = localStorage.getItem('appliedCoupon');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })(),

  setAppliedCoupon: (coupon) => set(() => {
    if (coupon) {
      localStorage.setItem('appliedCoupon', JSON.stringify(coupon));
    } else {
      localStorage.removeItem('appliedCoupon');
    }
    return { appliedCoupon: coupon };
  }),

  removeCoupon: () => set(() => {
    localStorage.removeItem('appliedCoupon');
    return { appliedCoupon: null };
  }),
  
  addToCart: (product) => set((state) => {
    const existingItem = state.cart.find(item => item.id === product.id);
    let updatedCart;
    
    if (existingItem) {
      updatedCart = state.cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      updatedCart = [...state.cart, { ...product, quantity: 1 }];
    }
    
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    return { cart: updatedCart };
  }),

  removeFromCart: (productId) => set((state) => {
    const updatedCart = state.cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    return { cart: updatedCart };
  }),

  updateQuantity: (productId, quantity) => set((state) => {
    const updatedCart = state.cart.map(item =>
      item.id === productId ? { ...item, quantity } : item
    ).filter(item => item.quantity > 0);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    return { cart: updatedCart };
  }),

  clearCart: () => set(() => {
    localStorage.removeItem('cart');
    localStorage.removeItem('appliedCoupon');
    return { cart: [], appliedCoupon: null };
  }),

  getCartTotal: () => {
    const state = useCartStore.getState();
    return state.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  },

  getCartCount: () => {
    const state = useCartStore.getState();
    return state.cart.reduce((count, item) => count + item.quantity, 0);
  },
}));

// Auth Store
export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  isAuthenticated: !!localStorage.getItem('user'),

  login: (userData) => set(() => {
    localStorage.setItem('user', JSON.stringify(userData));
    return { 
      user: userData,
      isAuthenticated: true 
    };
  }),

  logout: () => set(() => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return { 
      user: null,
      isAuthenticated: false 
    };
  }),

  setUser: (userData) => set(() => {
    localStorage.setItem('user', JSON.stringify(userData));
    return { 
      user: userData,
      isAuthenticated: true 
    };
  }),
}));

// Filter Store
export const useFilterStore = create((set) => ({
  filters: {
    category: '',
    priceRange: [0, 500000],
    brand: '',
    inStock: false,
    rating: 0,
  },

  setCategory: (category) => set((state) => ({
    filters: { ...state.filters, category }
  })),

  setPriceRange: (priceRange) => set((state) => ({
    filters: { ...state.filters, priceRange }
  })),

  setBrand: (brand) => set((state) => ({
    filters: { ...state.filters, brand }
  })),

  setInStock: (inStock) => set((state) => ({
    filters: { ...state.filters, inStock }
  })),

  setRating: (rating) => set((state) => ({
    filters: { ...state.filters, rating }
  })),

  resetFilters: () => set(() => ({
    filters: {
      category: '',
      priceRange: [0, 500000],
      brand: '',
      inStock: false,
      rating: 0,
    }
  })),
}));

// Comparison Store
export const useComparisonStore = create((set, get) => ({
  comparison: (JSON.parse(localStorage.getItem('comparison')) || []).slice(0, 3),

  addToComparison: (product) => {
    const state = get();
    const alreadyAdded = state.comparison.find(item => item.id === product.id);
    if (alreadyAdded) {
      return { success: false, reason: 'ALREADY_EXISTS' };
    }
    if (state.comparison.length >= 3) {
      return { success: false, reason: 'MAX_REACHED' };
    }
    const updatedComparison = [...state.comparison, product];
    localStorage.setItem('comparison', JSON.stringify(updatedComparison));
    set({ comparison: updatedComparison });
    return { success: true };
  },

  removeFromComparison: (productId) => set((state) => {
    const updatedComparison = state.comparison.filter(item => item.id !== productId);
    localStorage.setItem('comparison', JSON.stringify(updatedComparison));
    return { comparison: updatedComparison };
  }),

  clearComparison: () => set(() => {
    localStorage.removeItem('comparison');
    return { comparison: [] };
  }),

  isInComparison: (productId) => {
    const state = useComparisonStore.getState();
    return state.comparison.some(item => item.id === productId);
  },
}));

// Wishlist Store
export const useWishlistStore = create((set, get) => ({
  wishlist: JSON.parse(localStorage.getItem('wishlist')) || [],

  toggleWishlist: (product) => set((state) => {
    const exists = state.wishlist.some((item) => item.id === product.id);
    let updated;
    if (exists) {
      updated = state.wishlist.filter((item) => item.id !== product.id);
    } else {
      updated = [...state.wishlist, product];
    }
    localStorage.setItem('wishlist', JSON.stringify(updated));
    return { wishlist: updated };
  }),

  isInWishlist: (productId) => {
    return get().wishlist.some((item) => item.id === productId);
  },

  clearWishlist: () => set(() => {
    localStorage.removeItem('wishlist');
    return { wishlist: [] };
  }),
}));

// Theme Store (Dark / Light Mode)
export const useThemeStore = create((set, get) => ({
  darkMode: false,

  initTheme: () => {
    if (typeof window === 'undefined') return;
    const savedTheme = localStorage.getItem('theme');
    let isDark = false;
    if (savedTheme !== null) {
      isDark = savedTheme === 'dark';
    } else {
      isDark = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }

    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ darkMode: isDark });

    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleSystemChange = (e) => {
        if (localStorage.getItem('theme') === null) {
          get().setTheme(e.matches);
        }
      };
      mediaQuery.removeEventListener?.('change', handleSystemChange);
      mediaQuery.addEventListener?.('change', handleSystemChange);
    }
  },

  toggleDarkMode: () =>
    set((state) => {
      const next = !state.darkMode;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
      return { darkMode: next };
    }),

  toggleTheme: () => get().toggleDarkMode(),

  setTheme: (isDark) => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
    set({ darkMode: isDark });
  },
}));

