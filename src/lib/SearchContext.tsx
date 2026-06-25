import React, { createContext, useContext, useState, ReactNode } from "react";
import type { RecommendResult } from '@/lib/api-client/generated/api.schemas';

interface SearchContextType {
  lastResult: RecommendResult | null;
  setLastResult: (result: RecommendResult | null) => void;
  currentQuery: string;
  setCurrentQuery: (query: string) => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [lastResult, setLastResult] = useState<RecommendResult | null>(null);
  const [currentQuery, setCurrentQuery] = useState("");

  return (
    <SearchContext.Provider
      value={{
        lastResult,
        setLastResult,
        currentQuery,
        setCurrentQuery,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  const context = useContext(SearchContext);
  if (context === undefined) {
    throw new Error("useSearch must be used within a SearchProvider");
  }
  return context;
}
