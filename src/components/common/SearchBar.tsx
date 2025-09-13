import React, { useState, useRef, useEffect } from 'react';
import { SearchBarProps, SearchFilters, VideoQuality } from '@/types';
import './SearchBar.css';

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onFiltersChange,
  placeholder = 'Cari episode...',
  showFilters = false,
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    query: value,
    sortBy: 'episode',
    sortOrder: 'asc',
  });
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Common search suggestions
  const commonSearches = [
    'Episode 1000', 'Episode 1', 'Luffy vs Kaido', 'Wano Arc',
    'Marineford War', 'Gear 5', 'Devil Fruit', 'Straw Hat Pirates',
    'One Piece Film Red', 'Zoro vs King', 'Sanji vs Queen',
    'Episode terbaru', 'Episode populer', 'Arc terbaik'
  ];

  // Generate suggestions based on input
  useEffect(() => {
    if (value.length > 0) {
      const filtered = commonSearches.filter(suggestion =>
        suggestion.toLowerCase().includes(value.toLowerCase())
      );

      // Add episode number suggestions
      const episodeMatch = value.match(/(\d+)/);
      if (episodeMatch) {
        const num = parseInt(episodeMatch[1]);
        for (let i = Math.max(1, num - 2); i <= Math.min(2218, num + 2); i++) {
          filtered.unshift(`Episode ${i}`);
        }
      }

      setSuggestions(filtered.slice(0, 8));
    } else {
      setSuggestions(commonSearches.slice(0, 6));
    }
  }, [value]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setIsFilterOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    setFilters(prev => ({ ...prev, query: newValue }));
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (suggestion: string) => {
    onChange(suggestion);
    setFilters(prev => ({ ...prev, query: suggestion }));
    setShowSuggestions(false);
    inputRef.current?.blur();
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange?.(newFilters);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      setShowSuggestions(false);
      onFiltersChange?.(filters);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      inputRef.current?.blur();
    }
  };

  const clearSearch = () => {
    onChange('');
    setFilters(prev => ({ ...prev, query: '' }));
    inputRef.current?.focus();
  };

  return (
    <div className="search-bar" ref={searchRef}>
      <div className="search-input-container">
        <div className="search-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M21 21L16.514 16.506M19 10.5C19 15.194 15.194 19 10.5 19S2 15.194 2 10.5 5.806 2 10.5 2 19 5.806 19 10.5Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          className="search-input"
          autoComplete="off"
          spellCheck="false"
        />

        {value && (
          <button onClick={clearSearch} className="clear-button" title="Clear search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        {showFilters && (
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`filter-button ${isFilterOpen ? 'active' : ''}`}
            title="Search filters"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Search Suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="search-suggestions">
          <div className="suggestions-header">
            <span className="suggestions-title">Saran Pencarian</span>
            <button
              onClick={() => setShowSuggestions(false)}
              className="suggestions-close"
            >
              ×
            </button>
          </div>
          <div className="suggestions-list">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="suggestion-item"
              >
                <span className="suggestion-icon">
                  {suggestion.includes('Episode') ? '📺' : '🔍'}
                </span>
                <span className="suggestion-text">{suggestion}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Advanced Filters */}
      {showFilters && isFilterOpen && (
        <div className="search-filters">
          <div className="filter-header">
            <h3>Filter Pencarian</h3>
            <button
              onClick={() => setIsFilterOpen(false)}
              className="filter-close"
            >
              ×
            </button>
          </div>

          <div className="filter-grid">
            {/* Quality Filter */}
            <div className="filter-group">
              <label className="filter-label">Kualitas</label>
              <select
                value={filters.quality || 'all'}
                onChange={(e) => handleFilterChange('quality', e.target.value === 'all' ? undefined : e.target.value as VideoQuality)}
                className="filter-select"
              >
                <option value="all">Semua Kualitas</option>
                <option value="1080p">1080p HD</option>
                <option value="720p">720p HD</option>
                <option value="480p">480p</option>
                <option value="360p">360p</option>
              </select>
            </div>

            {/* Episode Range */}
            <div className="filter-group">
              <label className="filter-label">Range Episode</label>
              <div className="episode-range">
                <input
                  type="number"
                  placeholder="Dari"
                  min="1"
                  max="2218"
                  value={filters.episodeRange?.start || ''}
                  onChange={(e) => handleFilterChange('episodeRange', {
                    ...filters.episodeRange,
                    start: parseInt(e.target.value) || 1
                  })}
                  className="range-input"
                />
                <span className="range-separator">-</span>
                <input
                  type="number"
                  placeholder="Sampai"
                  min="1"
                  max="2218"
                  value={filters.episodeRange?.end || ''}
                  onChange={(e) => handleFilterChange('episodeRange', {
                    ...filters.episodeRange,
                    end: parseInt(e.target.value) || 2218
                  })}
                  className="range-input"
                />
              </div>
            </div>

            {/* Sort Options */}
            <div className="filter-group">
              <label className="filter-label">Urutkan</label>
              <div className="sort-options">
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="filter-select"
                >
                  <option value="episode">Nomor Episode</option>
                  <option value="title">Judul</option>
                  <option value="date">Tanggal Rilis</option>
                  <option value="rating">Rating</option>
                </select>
                <button
                  onClick={() => handleFilterChange('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')}
                  className={`sort-direction ${filters.sortOrder}`}
                  title={`Sort ${filters.sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
                >
                  {filters.sortOrder === 'asc' ? '↑' : '↓'}
                </button>
              </div>
            </div>

            {/* Arc Filter */}
            <div className="filter-group">
              <label className="filter-label">Arc/Saga</label>
              <select
                value={filters.arc || 'all'}
                onChange={(e) => handleFilterChange('arc', e.target.value === 'all' ? undefined : e.target.value)}
                className="filter-select"
              >
                <option value="all">Semua Arc</option>
                <option value="wano">Wano Arc</option>
                <option value="whole-cake">Whole Cake Island</option>
                <option value="dressrosa">Dressrosa</option>
                <option value="punk-hazard">Punk Hazard</option>
                <option value="fishman">Fishman Island</option>
                <option value="marineford">Marineford War</option>
                <option value="thriller-bark">Thriller Bark</option>
                <option value="enies-lobby">Enies Lobby</option>
                <option value="skypiea">Skypiea</option>
                <option value="arabasta">Arabasta</option>
                <option value="east-blue">East Blue</option>
              </select>
            </div>
          </div>

          <div className="filter-actions">
            <button
              onClick={() => {
                const resetFilters: SearchFilters = {
                  query: '',
                  sortBy: 'episode',
                  sortOrder: 'asc',
                };
                setFilters(resetFilters);
                onChange('');
                onFiltersChange?.(resetFilters);
              }}
              className="btn btn-ghost btn-sm"
            >
              Reset
            </button>
            <button
              onClick={() => {
                onFiltersChange?.(filters);
                setIsFilterOpen(false);
              }}
              className="btn btn-primary btn-sm"
            >
              Terapkan Filter
            </button>
          </div>
        </div>
      )}
    </div>
  );
};