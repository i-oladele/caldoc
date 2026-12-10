import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';

interface NewSearchContextType {
  /** Increases each time a new search is asked for; the home screen starts afresh when it changes. */
  searchId: number;
  requestNewSearch: () => void;
}

const NewSearchContext = createContext<NewSearchContextType | undefined>(undefined);

/** Lets the sidebar's "New search" button clear and focus the search on the home screen. */
export function NewSearchProvider({ children }: { children: ReactNode }) {
  const [searchId, setSearchId] = useState(0);
  const requestNewSearch = useCallback(() => setSearchId(id => id + 1), []);
  const value = useMemo(() => ({ searchId, requestNewSearch }), [searchId, requestNewSearch]);
  return <NewSearchContext.Provider value={value}>{children}</NewSearchContext.Provider>;
}

export function useNewSearch() {
  const context = useContext(NewSearchContext);
  if (context === undefined) {
    throw new Error('useNewSearch must be used within a NewSearchProvider');
  }
  return context;
}
