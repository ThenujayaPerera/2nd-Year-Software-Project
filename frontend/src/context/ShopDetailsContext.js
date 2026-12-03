import { createContext, useContext } from 'react';

export const ShopDetailsContext = createContext({
  shopDetails: null,
  loading: true,
  error: null,
});

export function useShopDetails() {
  return useContext(ShopDetailsContext);
}

export const toTelHref = (phone) => `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;

export const toWhatsAppHref = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : null;
};
