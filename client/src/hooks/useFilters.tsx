import React, { createContext, useContext, useState, useCallback } from 'react';
import type { Filters } from '../services/api';

interface FilterContextType {
  filters: Filters;
  setFilter: (key: keyof Filters, value: string | undefined) => void;
  resetFilters: () => void;
}

const FilterContext = createContext<FilterContextType | null>(null);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<Filters>({});

  const setFilter = useCallback((key: keyof Filters, value: string | undefined) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (value && value !== '') {
        next[key] = value;
      } else {
        delete next[key];
      }
      return next;
    });
  }, []);

  const resetFilters = useCallback(() => setFilters({}), []);

  return (
    <FilterContext.Provider value={{ filters, setFilter, resetFilters }}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters(): FilterContextType {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used within FilterProvider');
  return ctx;
}
