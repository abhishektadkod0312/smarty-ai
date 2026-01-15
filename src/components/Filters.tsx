'use client';

import { useState } from 'react';
import { Filter, X, ChevronDown } from 'lucide-react';
import { ContentType } from '@/types';

export interface FilterState {
  contentType: ContentType | 'all';
  dateRange: 'all' | 'today' | 'week' | 'month';
  tags: string[];
}

interface FiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  availableTags: string[];
}

const CONTENT_TYPES: { value: ContentType | 'all'; label: string }[] = [
  { value: 'all', label: 'All Types' },
  { value: 'text', label: 'Text' },
  { value: 'url', label: 'URLs' },
  { value: 'code', label: 'Code' },
  { value: 'image', label: 'Images' },
];

const DATE_RANGES: { value: FilterState['dateRange']; label: string }[] = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];

export default function Filters({ filters, onFiltersChange, availableTags }: FiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tagSearch, setTagSearch] = useState('');

  const hasActiveFilters = 
    filters.contentType !== 'all' || 
    filters.dateRange !== 'all' || 
    filters.tags.length > 0;

  const filteredTags = availableTags.filter(tag => 
    tag.toLowerCase().includes(tagSearch.toLowerCase()) &&
    !filters.tags.includes(tag)
  );

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter(t => t !== tag)
      : [...filters.tags, tag];
    onFiltersChange({ ...filters, tags: newTags });
  };

  const clearFilters = () => {
    onFiltersChange({ contentType: 'all', dateRange: 'all', tags: [] });
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
          hasActiveFilters
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
            : 'border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800'
        }`}
      >
        <Filter className="w-4 h-4" />
        <span className="text-sm font-medium">Filters</span>
        {hasActiveFilters && (
          <span className="bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded-full">
            {(filters.contentType !== 'all' ? 1 : 0) + 
             (filters.dateRange !== 'all' ? 1 : 0) + 
             filters.tags.length}
          </span>
        )}
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-zinc-800 border dark:border-zinc-700 rounded-xl shadow-lg z-50 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Filters</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Content Type */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
              Content Type
            </label>
            <div className="flex flex-wrap gap-1">
              {CONTENT_TYPES.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => onFiltersChange({ ...filters, contentType: value })}
                  className={`px-2 py-1 text-xs rounded-md transition-colors ${
                    filters.contentType === value
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-zinc-700 hover:bg-gray-200 dark:hover:bg-zinc-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
              Date Range
            </label>
            <div className="flex flex-wrap gap-1">
              {DATE_RANGES.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => onFiltersChange({ ...filters, dateRange: value })}
                  className={`px-2 py-1 text-xs rounded-md transition-colors ${
                    filters.dateRange === value
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-zinc-700 hover:bg-gray-200 dark:hover:bg-zinc-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
              Tags
            </label>
            
            {/* Selected tags */}
            {filters.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {filters.tags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className="flex items-center gap-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full"
                  >
                    #{tag}
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}

            {/* Tag search */}
            {availableTags.length > 0 && (
              <>
                <input
                  type="text"
                  value={tagSearch}
                  onChange={(e) => setTagSearch(e.target.value)}
                  placeholder="Search tags..."
                  className="w-full px-2 py-1 text-sm border rounded dark:bg-zinc-700 dark:border-zinc-600 mb-2"
                />
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                  {filteredTags.slice(0, 10).map(tag => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className="px-2 py-0.5 bg-gray-100 dark:bg-zinc-700 text-xs rounded-full hover:bg-gray-200 dark:hover:bg-zinc-600"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
