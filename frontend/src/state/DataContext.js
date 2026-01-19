import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  // fetchItems now accepts an options object
  const fetchItems = useCallback(async ({ offset = 0, limit = 10, q = '' } = {}) => {
    const url = new URL('http://localhost:5000/api/items');
    url.searchParams.set('offset', offset);
    url.searchParams.set('limit', limit);
    if (q) url.searchParams.set('q', q);

    const res = await fetch(url.toString());
    const json = await res.json();

    // backend should return { results, totalMatches }
    setItems(json.results || []);
    setTotal(json.totalMatches || 0);
  }, []);

  return (
    <DataContext.Provider value={{ items, total, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
