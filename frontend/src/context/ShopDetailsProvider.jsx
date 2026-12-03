import { useEffect, useState } from 'react';
import { shopAPI } from '../services/api';
import { ShopDetailsContext } from './ShopDetailsContext';

export function ShopDetailsProvider({ children }) {
  const [shopDetails, setShopDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    shopAPI.getDetails()
      .then(({ data }) => {
        if (!data || typeof data !== 'object') {
          throw new Error('The shop details response was empty or invalid.');
        }
        if (active) setShopDetails(data);
      })
      .catch((requestError) => {
        console.error('Failed to load public shop details:', requestError);
        if (active) setError(requestError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <ShopDetailsContext.Provider value={{ shopDetails, loading, error }}>
      {children}
    </ShopDetailsContext.Provider>
  );
}
