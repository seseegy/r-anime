import React, { useEffect, useState, useCallback } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { useEpisodes } from '@/hooks/useEpisodes';
import { EpisodeCard } from '@/components/episode/EpisodeCard';
import { VideoPlayer } from '@/components/player/VideoPlayer';
import { Episode } from '@/types';
import './HomePage.css';

interface HomePageProps {
  searchQuery?: string;
}

const HomePage: React.FC<HomePageProps> = ({ searchQuery = '' }) => {
  const { state, actions } = useAppContext();
  const { episodes, filteredEpisodes, isLoading, hasMore, loadMore } = useEpisodes();
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Update search when searchQuery prop changes
  useEffect(() => {
    if (searchQuery !== state.searchQuery) {
      actions.searchEpisodes(searchQuery);
    }
  }, [searchQuery, state.searchQuery, actions]);

  // Handle episode play
  const handleEpisodePlay = useCallback((episode: Episode) => {
    setSelectedEpisode(episode);
    actions.setCurrentEpisode(episode);
    actions.togglePlayer(true);
  }, [actions]);

  // Handle episode favorite
  const handleEpisodeFavorite = useCallback((episodeId: string) => {
    // TODO: Implement favorite functionality
    console.log('Toggle favorite for episode:', episodeId);
  }, []);

  // Handle video player close
  const handlePlayerClose = useCallback(() => {
    setSelectedEpisode(null);
    actions.togglePlayer(false);
  }, [actions]);

  // Handle feedback submission
  const handleFeedbackSubmit = useCallback((feedback: any) => {
    actions.addFeedback(feedback);
  }, [actions]);

  // Infinite scroll handler
  const handleLoadMore = useCallback(() => {
    if (hasMore && !isLoading) {
      loadMore();
    }
  }, [hasMore, isLoading, loadMore]);

  // Scroll event for infinite loading
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop
        >= document.documentElement.offsetHeight - 1000
      ) {
        handleLoadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleLoadMore]);

  return (
    <div className="home-page">
      <div className="container">
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-content">
            <h1 className="hero-title">
              🏴‍☠️ One Piece Streaming Indonesia
            </h1>
            <p className="hero-subtitle">
              Nonton {episodes.length}+ episode One Piece dengan kualitas HD terbaik
            </p>
            {episodes.length > 0 && (
              <div className="hero-stats">
                <div className="stat-item">
                  <span className="stat-number">{episodes.length}</span>
                  <span className="stat-label">Total Episode</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">{state.feedback.length}</span>
                  <span className="stat-label">User Feedback</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">HD</span>
                  <span className="stat-label">Kualitas Video</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Controls Section */}
        <section className="controls-section">
          <div className="controls-left">
            <h2 className="section-title">
              {searchQuery ? `Hasil pencarian: "${searchQuery}"` : 'Semua Episode'}
            </h2>
            <p className="section-subtitle">
              {filteredEpisodes.length} episode ditemukan
            </p>
          </div>

          <div className="controls-right">
            <div className="view-toggle">
              <button
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid View"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z"/>
                </svg>
              </button>
              <button
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List View"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/>
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* Episodes Grid/List */}
        <section className="episodes-section">
          {isLoading && filteredEpisodes.length === 0 ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Memuat episode...</p>
            </div>
          ) : filteredEpisodes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>Tidak ada episode ditemukan</h3>
              <p>Coba ubah kata kunci pencarian atau hapus filter</p>
              {searchQuery && (
                <button
                  onClick={() => actions.searchEpisodes('')}
                  className="btn btn-primary"
                >
                  Lihat Semua Episode
                </button>
              )}
            </div>
          ) : (
            <>
              <div className={`episodes-container ${viewMode}`}>
                {filteredEpisodes.map((episode) => (
                  <EpisodeCard
                    key={episode.id}
                    episode={episode}
                    onPlay={handleEpisodePlay}
                    onFavorite={handleEpisodeFavorite}
                    isCompact={viewMode === 'list'}
                    showProgress={true}
                  />
                ))}
              </div>

              {/* Load More */}
              {hasMore && (
                <div className="load-more-section">
                  <button
                    onClick={handleLoadMore}
                    disabled={isLoading}
                    className="btn btn-secondary load-more-btn"
                  >
                    {isLoading ? (
                      <>
                        <span className="loading-spinner small"></span>
                        Memuat...
                      </>
                    ) : (
                      <>
                        <span>📺</span>
                        Muat Lebih Banyak
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Quick Access */}
        <section className="quick-access-section">
          <h3>Akses Cepat</h3>
          <div className="quick-access-grid">
            <button
              onClick={() => handleEpisodePlay(episodes[0])}
              className="quick-btn"
              disabled={episodes.length === 0}
            >
              <span className="quick-icon">🎬</span>
              <span>Episode Pertama</span>
            </button>
            <button
              onClick={() => {
                const randomEpisode = episodes[Math.floor(Math.random() * episodes.length)];
                if (randomEpisode) handleEpisodePlay(randomEpisode);
              }}
              className="quick-btn"
              disabled={episodes.length === 0}
            >
              <span className="quick-icon">🎲</span>
              <span>Episode Random</span>
            </button>
            <button
              onClick={() => handleEpisodePlay(episodes[episodes.length - 1])}
              className="quick-btn"
              disabled={episodes.length === 0}
            >
              <span className="quick-icon">⭐</span>
              <span>Episode Terbaru</span>
            </button>
            <button
              onClick={() => actions.searchEpisodes('Episode 1000')}
              className="quick-btn"
            >
              <span className="quick-icon">🔥</span>
              <span>Episode 1000</span>
            </button>
          </div>
        </section>
      </div>

      {/* Video Player Modal */}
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

export default HomePage;