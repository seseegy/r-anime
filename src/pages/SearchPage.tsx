import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
import { useEpisodes } from '@/hooks/useEpisodes';
import { EpisodeCard } from '@/components/episode/EpisodeCard';
import { VideoPlayer } from '@/components/player/VideoPlayer';
import { SearchBar } from '@/components/common/SearchBar';
import { Episode, SearchFilters } from '@/types';
import './SearchPage.css';

interface SearchPageProps {
  searchQuery?: string;
}

const SearchPage: React.FC<SearchPageProps> = ({ searchQuery = '' }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, actions } = useAppContext();
  const { episodes, filteredEpisodes, isLoading } = useEpisodes();
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    query: searchQuery || searchParams.get('q') || '',
    sortBy: 'episode',
    sortOrder: 'asc',
  });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Update search when URL params change
  useEffect(() => {
    const urlQuery = searchParams.get('q') || '';
    if (urlQuery !== searchFilters.query) {
      setSearchFilters(prev => ({ ...prev, query: urlQuery }));
      actions.searchEpisodes(urlQuery);
    }
  }, [searchParams, searchFilters.query, actions]);

  // Update URL when search changes
  const handleSearchChange = (newFilters: SearchFilters) => {
    setSearchFilters(newFilters);
    actions.searchEpisodes(newFilters.query);

    // Update URL
    const newSearchParams = new URLSearchParams();
    if (newFilters.query) {
      newSearchParams.set('q', newFilters.query);
    }
    if (newFilters.quality) {
      newSearchParams.set('quality', newFilters.quality);
    }
    if (newFilters.sortBy !== 'episode') {
      newSearchParams.set('sort', newFilters.sortBy);
    }
    if (newFilters.sortOrder !== 'asc') {
      newSearchParams.set('order', newFilters.sortOrder);
    }

    setSearchParams(newSearchParams);
  };

  const handleEpisodePlay = (episode: Episode) => {
    setSelectedEpisode(episode);
    actions.setCurrentEpisode(episode);
    actions.togglePlayer(true);
  };

  const handlePlayerClose = () => {
    setSelectedEpisode(null);
    actions.togglePlayer(false);
  };

  const handleFeedbackSubmit = (feedback: any) => {
    actions.addFeedback(feedback);
  };

  // Get search suggestions based on current query
  const getSearchSuggestions = () => {
    if (!searchFilters.query) return [];

    const query = searchFilters.query.toLowerCase();
    const suggestions = [
      ...episodes
        .filter(ep => ep.title.toLowerCase().includes(query))
        .slice(0, 5)
        .map(ep => ep.title),
      // Add popular search terms
      ...[
        'Episode 1000', 'Luffy vs Kaido', 'Gear 5', 'Wano Arc',
        'Marineford War', 'Devil Fruit', 'Straw Hat Pirates'
      ].filter(term => term.toLowerCase().includes(query))
    ];

    return Array.from(new Set(suggestions)).slice(0, 8);
  };

  const searchSuggestions = getSearchSuggestions();
  const hasResults = filteredEpisodes.length > 0;
  const isSearching = Boolean(searchFilters.query);

  return (
    <div className="search-page">
      <div className="container">
        {/* Search Header */}
        <div className="search-header">
          <div className="search-title-section">
            <h1 className="search-title">
              🔍 Cari Episode One Piece
            </h1>
            <p className="search-subtitle">
              Temukan episode favorit dari {episodes.length}+ koleksi lengkap
            </p>
          </div>

          {/* Main Search Bar */}
          <div className="search-main">
            <SearchBar
              value={searchFilters.query}
              onChange={(value) => handleSearchChange({ ...searchFilters, query: value })}
              onFiltersChange={handleSearchChange}
              placeholder="Cari episode, arc, atau karakter..."
              showFilters={true}
            />
          </div>

          {/* Search Stats */}
          {isSearching && (
            <div className="search-stats">
              <div className="stats-info">
                <span className="result-count">
                  {filteredEpisodes.length} hasil ditemukan
                </span>
                <span className="search-term">
                  untuk "{searchFilters.query}"
                </span>
              </div>

              {!hasResults && (
                <button
                  onClick={() => handleSearchChange({ ...searchFilters, query: '' })}
                  className="btn btn-ghost btn-sm"
                >
                  Hapus Filter
                </button>
              )}
            </div>
          )}
        </div>

        {/* Search Suggestions */}
        {!isSearching && searchSuggestions.length === 0 && (
          <div className="search-suggestions-section">
            <h3>Pencarian Populer:</h3>
            <div className="suggestion-tags">
              {[
                'Episode 1', 'Episode 1000', 'Luffy vs Kaido', 'Gear 5',
                'Wano Arc', 'Marineford War', 'Enies Lobby', 'Skypiea',
                'Devil Fruit', 'Zoro vs King', 'Sanji vs Queen'
              ].map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSearchChange({ ...searchFilters, query: suggestion })}
                  className="suggestion-tag"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results Section */}
        {isSearching && (
          <div className="search-results">
            {/* Controls */}
            <div className="results-controls">
              <div className="controls-left">
                <h2>Hasil Pencarian</h2>
              </div>

              {hasResults && (
                <div className="controls-right">
                  <div className="view-toggle">
                    <button
                      className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                      onClick={() => setViewMode('grid')}
                      title="Grid View"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z"/>
                      </svg>
                    </button>
                    <button
                      className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                      onClick={() => setViewMode('list')}
                      title="List View"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/>
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Loading State */}
            {isLoading ? (
              <div className="search-loading">
                <div className="loading-spinner"></div>
                <p>Mencari episode...</p>
              </div>
            ) : hasResults ? (
              /* Results Grid */
              <div className={`search-results-grid ${viewMode}`}>
                {filteredEpisodes.map((episode) => (
                  <EpisodeCard
                    key={episode.id}
                    episode={episode}
                    onPlay={handleEpisodePlay}
                    isCompact={viewMode === 'list'}
                    showProgress={true}
                  />
                ))}
              </div>
            ) : (
              /* No Results */
              <div className="no-results">
                <div className="no-results-icon">😔</div>
                <h3>Tidak ada hasil ditemukan</h3>
                <p>
                  Tidak dapat menemukan episode yang cocok dengan "{searchFilters.query}".
                  Coba kata kunci lain atau periksa ejaan.
                </p>

                <div className="no-results-suggestions">
                  <h4>Saran pencarian:</h4>
                  <ul>
                    <li>Gunakan kata kunci yang lebih umum (contoh: "Luffy" bukan "Monkey D. Luffy")</li>
                    <li>Coba cari berdasarkan nomor episode (contoh: "Episode 1000")</li>
                    <li>Cari berdasarkan nama arc (contoh: "Wano", "Marineford")</li>
                    <li>Periksa ejaan kata kunci</li>
                  </ul>
                </div>

                <div className="no-results-actions">
                  <button
                    onClick={() => handleSearchChange({ ...searchFilters, query: '' })}
                    className="btn btn-primary"
                  >
                    Lihat Semua Episode
                  </button>
                  <button
                    onClick={() => {
                      const randomEpisode = episodes[Math.floor(Math.random() * episodes.length)];
                      if (randomEpisode) handleEpisodePlay(randomEpisode);
                    }}
                    className="btn btn-secondary"
                  >
                    Episode Random
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Default State - No Search */}
        {!isSearching && (
          <div className="search-default">
            <div className="search-categories">
              <h3>Cari berdasarkan kategori:</h3>

              <div className="category-grid">
                <div className="category-card">
                  <div className="category-icon">📺</div>
                  <h4>Episode Number</h4>
                  <p>Cari berdasarkan nomor episode spesifik</p>
                  <div className="category-examples">
                    {['Episode 1', 'Episode 500', 'Episode 1000'].map((example, index) => (
                      <button
                        key={index}
                        onClick={() => handleSearchChange({ ...searchFilters, query: example })}
                        className="example-btn"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="category-card">
                  <div className="category-icon">⚔️</div>
                  <h4>Arc / Saga</h4>
                  <p>Jelajahi episode berdasarkan arc cerita</p>
                  <div className="category-examples">
                    {['Wano Arc', 'Marineford War', 'Enies Lobby'].map((example, index) => (
                      <button
                        key={index}
                        onClick={() => handleSearchChange({ ...searchFilters, query: example })}
                        className="example-btn"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="category-card">
                  <div className="category-icon">👤</div>
                  <h4>Karakter</h4>
                  <p>Temukan episode favorit karakter tertentu</p>
                  <div className="category-examples">
                    {['Luffy', 'Zoro', 'Sanji'].map((example, index) => (
                      <button
                        key={index}
                        onClick={() => handleSearchChange({ ...searchFilters, query: example })}
                        className="example-btn"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Episodes */}
            <div className="recent-episodes">
              <h3>Episode Terbaru:</h3>
              <div className="recent-grid">
                {episodes.slice(-6).reverse().map((episode) => (
                  <EpisodeCard
                    key={episode.id}
                    episode={episode}
                    onPlay={handleEpisodePlay}
                    isCompact={true}
                    showProgress={false}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Video Player */}
      {selectedEpisode && (
        <VideoPlayer
          episode={selectedEpisode}
          isOpen={state.isPlayerOpen}
          onClose={handlePlayerClose}
          onFeedback={handleFeedbackSubmit}
          autoPlay={state.userPreferences.autoPlay}
        />
      )}
    </div>
  );
};

export default SearchPage;