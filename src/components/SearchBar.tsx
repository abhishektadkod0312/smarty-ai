'use client';

import { useState, useCallback } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { SearchResult } from '@/types';

interface SearchBarProps {
  onResults: (results: SearchResult[] | null, searchType?: string) => void;
  onSearching: (isSearching: boolean) => void;
}

export default function SearchBar({ onResults, onSearching }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      onResults(null);
      return;
    }

    setIsSearching(true);
    onSearching(true);
    setError(null);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });

      if (!res.ok) {
        throw new Error('Search failed');
      }

      const data = await res.json();
      onResults(data.results, data.searchType);
      
      if (data.warning) {
        setError(data.warning);
      }
    } catch (err) {
      console.error('Search error:', err);
      setError('Search failed. Please try again.');
      onResults(null);
    } finally {
      setIsSearching(false);
      onSearching(false);
    }
  }, [onResults, onSearching]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    setError(null);
    onResults(null);
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your items with natural language..."
            className="w-full pl-12 pr-20 py-3 border rounded-xl dark:bg-zinc-800 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-lg"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={isSearching || !query.trim()}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
            >
              {isSearching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Search'
              )}
            </button>
          </div>
        </div>
      </form>
      
      {error && (
        <p className="mt-2 text-sm text-amber-600 dark:text-amber-400">{error}</p>
      )}
    </div>
  );
}
