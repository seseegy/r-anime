import React, { useState, useRef, useEffect } from 'react';
import { EpisodeCardProps } from '@/types';
import { useAppContext } from '@/contexts/AppContext';
import { useFeedback } from '@/hooks/useFeedback';
import './EpisodeCard.css';

export const EpisodeCard: React.FC<EpisodeCardProps> = ({
  episode,
  onPlay,
  onFavorite,
  isCompact = false,
  showProgress = true,
}) => {
  const { state } = useAppContext();
  const { feedback } = useFeedback();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Find feedback for this episode
  const episodeFeedback = feedback.find(f =>
    f.originalIndex === episode.episodeNumber - 1
  );

  // Check if episode is confirmed by user feedback
  const isConfirmed = episodeFeedback?.isAccurate !== false;
  const userConfirmedEpisode = episodeFeedback?.episodeNumber;

  // Intersection Observer for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Simulate image loading
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => setIsLoaded(true), 100);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  const handlePlayClick = () => {
    onPlay(episode);

    // Track analytics
    console.log('Episode played:', {
      episodeId: episode.id,
      episodeNumber: episode.episodeNumber,
      timestamp: new Date().toISOString(),
    });
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavorite?.(episode.id);
  };

  const getProgressWidth = () => {
    if (!episode.lastWatchedPosition || !showProgress) return 0;
    // Assuming 24 minutes = 1440 seconds per episode
    const totalDuration = 1440;
    return Math.min((episode.lastWatchedPosition / totalDuration) * 100, 100);
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return episode.duration;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getArcName = (episodeNumber: number): string => {
    if (episodeNumber >= 1015) return 'Wano Arc';
    if (episodeNumber >= 825) return 'Whole Cake Island';
    if (episodeNumber >= 629) return 'Dressrosa';
    if (episodeNumber >= 579) return 'Punk Hazard';
    if (episodeNumber >= 517) return 'Fishman Island';
    if (episodeNumber >= 385) return 'Thriller Bark';
    if (episodeNumber >= 264) return 'Enies Lobby';
    if (episodeNumber >= 144) return 'Skypiea';
    if (episodeNumber >= 62) return 'Arabasta';
    return 'East Blue';
  };

  return (
    <div
      ref={cardRef}
      className={`episode-card ${isCompact ? 'compact' : ''} ${isLoaded ? 'loaded' : ''}`}
      onClick={handlePlayClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePlayClick();
        }
      }}
      aria-label={`Play ${episode.title}`}
    >
      {/* Thumbnail Container */}
      <div className="episode-thumbnail">
        <div className="thumbnail-placeholder">
          {!isLoaded ? (
            <div className="thumbnail-skeleton">
              <div className="skeleton-shimmer"></div>
            </div>
          ) : (
            <div className="thumbnail-content">
              <div className="episode-number-badge">
                <span className="episode-label">EP</span>
                <span className="episode-number">{episode.episodeNumber}</span>
              </div>

              <div className="thumbnail-overlay">
                <button className="play-button" aria-label="Play episode">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </button>
              </div>

              {/* Quality Badge */}
              <div className="quality-badge">
                <span>{episode.quality}</span>
              </div>

              {/* Favorite Button */}
              <button
                onClick={handleFavoriteClick}
                className="favorite-button"
                aria-label="Add to favorites"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {showProgress && episode.lastWatchedPosition && (
          <div className="episode-progress">
            <div
              className="progress-fill"
              style={{ width: `${getProgressWidth()}%` }}
            ></div>
          </div>
        )}
      </div>

      {/* Episode Info */}
      <div className="episode-info">
        <div className="episode-header">
          <h3 className="episode-title">{episode.title}</h3>
          {episode.isWatched && (
            <span className="watched-indicator" title="Already watched">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
            </span>
          )}
        </div>

        {!isCompact && (
          <>
            <p className="episode-description">{episode.description}</p>

            <div className="episode-metadata">
              <div className="metadata-row">
                <span className="metadata-item">
                  <span className="metadata-icon">🎬</span>
                  <span>{getArcName(episode.episodeNumber)}</span>
                </span>
                <span className="metadata-item">
                  <span className="metadata-icon">⏱️</span>
                  <span>{formatDuration(episode.lastWatchedPosition)}</span>
                </span>
              </div>

              <div className="metadata-row">
                <span className="metadata-item">
                  <span className="metadata-icon">👀</span>
                  <span>{episode.views || 0} views</span>
                </span>
                {episode.rating && (
                  <span className="metadata-item">
                    <span className="metadata-icon">⭐</span>
                    <span>{episode.rating.toFixed(1)}</span>
                  </span>
                )}
              </div>
            </div>
          </>
        )}

        {/* Feedback Status */}
        {episodeFeedback && (
          <div className="feedback-status">
            {isConfirmed ? (
              <div className="feedback-confirmed">
                <span className="feedback-icon">✅</span>
                <span className="feedback-text">
                  Dikonfirmasi sebagai Episode {userConfirmedEpisode}
                </span>
              </div>
            ) : (
              <div className="feedback-disputed">
                <span className="feedback-icon">⚠️</span>
                <span className="feedback-text">
                  Perlu verifikasi - dilaporkan sebagai Episode {userConfirmedEpisode}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {!isCompact && (
          <div className="episode-actions">
            <button
              onClick={handlePlayClick}
              className="btn btn-primary btn-sm"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
              Tonton Sekarang
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                // Add to watch later functionality
                console.log('Added to watch later:', episode.id);
              }}
              className="btn btn-ghost btn-sm"
              title="Watch Later"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                // Share functionality
                if (navigator.share) {
                  navigator.share({
                    title: episode.title,
                    text: episode.description,
                    url: window.location.href,
                  });
                } else {
                  // Fallback copy to clipboard
                  navigator.clipboard.writeText(window.location.href);
                }
              }}
              className="btn btn-ghost btn-sm"
              title="Share"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
                <polyline points="16,6 12,2 8,6"/>
                <line x1="12" y1="2" x2="12" y2="15"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Hover Effects */}
      <div className="card-hover-effects">
        <div className="hover-glow"></div>
        <div className="hover-border"></div>
      </div>
    </div>
  );
};