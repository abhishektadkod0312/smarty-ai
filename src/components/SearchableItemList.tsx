'use client';

import { useState, useEffect, useCallback } from 'react';
import { Item, SearchResult } from '@/types';
import SearchBar from './SearchBar';
import ItemList from './ItemList';
import Filters, { FilterState } from './Filters';

interface SearchableItemListProps {
  initialItems: Item[];
  initialTags: string[];
}

const defaultFilters: FilterState = {
  contentType: 'all',
  dateRange: 'all',
  tags: [],
};

export default function SearchableItemList({ initialItems, initialTags }: SearchableItemListProps) {
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null);
  const [filteredItems, setFilteredItems] = useState<Item[]>(initialItems);
  const [isSearching, setIsSearching] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [searchType, setSearchType] = useState<string | undefined>();
  const [filters, setFilters] = useState<FilterState>(defaultFilters);

  const handleResults = (results: SearchResult[] | null, type?: string) => {
    setSearchResults(results);
    setSearchType(type);
  };

  const fetchFilteredItems = useCallback(async (currentFilters: FilterState) => {
    const hasFilters = 
      currentFilters.contentType !== 'all' || 
      currentFilters.dateRange !== 'all' || 
      currentFilters.tags.length > 0;

    if (!hasFilters) {
      setFilteredItems(initialItems);
      return;
    }

    setIsFiltering(true);
    try {
      const params = new URLSearchParams();
      if (currentFilters.contentType !== 'all') {
        params.set('contentType', currentFilters.contentType);
      }
      if (currentFilters.dateRange !== 'all') {
        params.set('dateRange', currentFilters.dateRange);
      }
      if (currentFilters.tags.length > 0) {
        params.set('tags', currentFilters.tags.join(','));
      }

      const res = await fetch(`/api/items?${params.toString()}`);
      if (res.ok) {
        const items = await res.json();
        setFilteredItems(items);
      }
    } catch (error) {
      console.error('Failed to filter items:', error);
    } finally {
      setIsFiltering(false);
    }
  }, [initialItems]);

  useEffect(() => {
    fetchFilteredItems(filters);
  }, [filters, fetchFilteredItems]);

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    // Clear search results when filters change
    setSearchResults(null);
  };

  const isShowingResults = searchResults !== null;
  const displayItems = isShowingResults ? searchResults : filteredItems;

  const hasActiveFilters = 
    filters.contentType !== 'all' || 
    filters.dateRange !== 'all' || 
    filters.tags.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchBar onResults={handleResults} onSearching={setIsSearching} />
        </div>
        <Filters 
          filters={filters} 
          onFiltersChange={handleFiltersChange} 
          availableTags={initialTags}
        />
      </div>
      
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">
            {isShowingResults ? 'Search Results' : hasActiveFilters ? 'Filtered Items' : 'Recent Items'}
          </h2>
          {isShowingResults && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
              {searchType === 'semantic' && ' • Semantic search'}
              {searchType === 'text' && ' • Text search'}
            </p>
          )}
          {!isShowingResults && hasActiveFilters && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''} match your filters
            </p>
          )}
        </div>
        
        {isShowingResults && (
          <button
            onClick={() => setSearchResults(null)}
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            Show all items
          </button>
        )}
      </div>

      {isSearching || isFiltering ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-pulse text-gray-500">
            {isSearching ? 'Searching...' : 'Filtering...'}
          </div>
        </div>
      ) : (
        <ItemList items={displayItems} showSimilarity={isShowingResults} />
      )}
    </div>
  );
}
