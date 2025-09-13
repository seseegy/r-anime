import React, { useEffect, useRef, useState, useCallback } from 'react';
import { VideoPlayerProps, UserFeedback } from '@/types';
import { useVideoPlayer } from '@/hooks/useVideoPlayer';
import { useAppContext } from '@/contexts/AppContext';
import { FeedbackForm } from './FeedbackForm';
import './VideoPlayer.css';

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  episode,
  isOpen,
  onClose,
  onFeedback,
  autoPlay = true,
}) => {
  const { state, actions } = useAppContext();
  const { playerState, actions: playerActions } = useVideoPlayer();
  const [showControls, setShowControls] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [controlsTimeout, setControlsTimeout] = useState<NodeJS.Timeout | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isBuffering, setIsBuffering] = useState(false);

  // Auto-hide controls
  const resetControlsTimeout = useCallback(() => {
    if (controlsTimeout) {
      clearTimeout(controlsTimeout);
    }
    setShowControls(true);
    const timeout = setTimeout(() => {
      if (playerState.isPlaying) {
        setShowControls(false);
      }
    }, 3000);
    setControlsTimeout(timeout);
  }, [controlsTimeout, playerState.isPlaying]);

  // Handle mouse movement
  useEffect(() => {
    if (isOpen) {
      resetControlsTimeout();
    }
    return () => {
      if (controlsTimeout) {
        clearTimeout(controlsTimeout);
      }
    };
  }, [isOpen, resetControlsTimeout, controlsTimeout]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case ' ':
          e.preventDefault();
          playerState.isPlaying ? playerActions.pause() : playerActions.play();
          break;
        case 'f':
          e.preventDefault();
          playerActions.toggleFullscreen();
          break;
        case 'm':
          e.preventDefault();
          playerActions.setVolume(playerState.volume > 0 ? 0 : 1);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          playerActions.seek(playerState.currentTime - 10);
          break;
        case 'ArrowRight':
          e.preventDefault();
          playerActions.seek(playerState.currentTime + 10);
          break;
      }
      resetControlsTimeout();
    };

    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  }, [isOpen, playerState, playerActions, onClose, resetControlsTimeout]);

  // Handle iframe load
  const handleIframeLoad = () => {
    setIsBuffering(false);
    setVideoError(null);
  };

  // Handle iframe error
  const handleIframeError = () => {
    setVideoError('Gagal memuat video. Silakan coba lagi.');
    setIsBuffering(false);
  };

  // Convert blogger URL to embed format
  const getEmbedUrl = (url: string): string => {
    try {
      const urlObj = new URL(url);
      const token = urlObj.searchParams.get('token');
      if (token) {
        // Return the original URL as it should work for embedding
        return url;
      }
      return url;
    } catch {
      return url;
    }
  };

  // Handle feedback submission
  const handleFeedbackSubmit = (feedbackData: Partial<UserFeedback>) => {
    const completeFeedback: Partial<UserFeedback> = {
      ...feedbackData,
      originalIndex: episode.episodeNumber - 1,
      streamingUrl: episode.streamingUrl,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      screenSize: `${window.screen.width}x${window.screen.height}`,
    };

    onFeedback(completeFeedback);
    setShowFeedback(false);

    // Show success message
    setTimeout(() => {
      alert('Terima kasih! Feedback Anda telah dikirim dan membantu perbaikan website.');
    }, 100);
  };

  // Format time
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Get next/previous episodes
  const getNextEpisode = () => {
    const nextIndex = episode.episodeNumber;
    return state.episodes.find(ep => ep.episodeNumber === nextIndex + 1);
  };

  const getPreviousEpisode = () => {
    const prevIndex = episode.episodeNumber;
    return state.episodes.find(ep => ep.episodeNumber === prevIndex - 1);
  };

  if (!isOpen || !episode) return null;

  return (
    <div className={`video-player-overlay ${isOpen ? 'active' : ''}`}>
      <div className="video-player-container">
        <div
          ref={playerRef}
          className={`video-player ${showControls ? 'show-controls' : ''} ${playerState.isFullscreen ? 'fullscreen' : ''}`}
          onMouseMove={resetControlsTimeout}
          onMouseLeave={() => playerState.isPlaying && setShowControls(false)}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="player-close-btn"
            title="Close Player (Esc)"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>

          {/* Video Container */}
          <div className="video-container">
            {videoError ? (
              <div className="video-error">
                <div className="error-content">
                  <h3>Error Loading Video</h3>
                  <p>{videoError}</p>
                  <div className="error-actions">
                    <button
                      onClick={() => {
                        setVideoError(null);
                        setIsBuffering(true);
                        if (iframeRef.current) {
                          iframeRef.current.src = getEmbedUrl(episode.streamingUrl);
                        }
                      }}
                      className="btn btn-primary"
                    >
                      Coba Lagi
                    </button>
                    <button
                      onClick={() => setShowFeedback(true)}
                      className="btn btn-secondary"
                    >
                      Laporkan Masalah
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {isBuffering && (
                  <div className="video-loading">
                    <div className="loading-spinner">
                      <div className="spinner"></div>
                      <p>Memuat video...</p>
                    </div>
                  </div>
                )}

                <iframe
                  ref={iframeRef}
                  src={getEmbedUrl(episode.streamingUrl)}
                  title={episode.title}
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  onLoad={handleIframeLoad}
                  onError={handleIframeError}
                  style={{ opacity: isBuffering ? 0 : 1 }}
                />
              </>
            )}

            {/* Player Controls */}
            <div className={`player-controls ${showControls ? 'visible' : ''}`}>
              {/* Top Controls */}
              <div className="controls-top">
                <div className="episode-info-header">
                  <h2 className="episode-title">{episode.title}</h2>
                  <div className="episode-meta">
                    <span>Episode {episode.episodeNumber}</span>
                    <span>•</span>
                    <span>{episode.quality}</span>
                    <span>•</span>
                    <span>{episode.duration}</span>
                  </div>
                </div>
              </div>

              {/* Bottom Controls */}
              <div className="controls-bottom">
                {/* Progress Bar */}
                <div className="progress-container">
                  <div className="progress-bar">
                    <div
                      className="progress-buffer"
                      style={{ width: '100%' }}
                    ></div>
                    <div
                      className="progress-played"
                      style={{ width: `${(playerState.currentTime / playerState.duration) * 100}%` }}
                    ></div>
                    <input
                      type="range"
                      min="0"
                      max={playerState.duration}
                      value={playerState.currentTime}
                      onChange={(e) => playerActions.seek(Number(e.target.value))}
                      className="progress-scrubber"
                    />
                  </div>
                  <div className="progress-time">
                    <span>{formatTime(playerState.currentTime)}</span>
                    <span>/</span>
                    <span>{formatTime(playerState.duration)}</span>
                  </div>
                </div>

                {/* Control Buttons */}
                <div className="controls-actions">
                  <div className="controls-left">
                    {/* Previous Episode */}
                    {getPreviousEpisode() && (
                      <button
                        onClick={() => {
                          const prevEp = getPreviousEpisode();
                          if (prevEp) {
                            actions.setCurrentEpisode(prevEp);
                          }
                        }}
                        className="control-btn"
                        title="Previous Episode"
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
                        </svg>
                      </button>
                    )}

                    {/* Play/Pause */}
                    <button
                      onClick={() => playerState.isPlaying ? playerActions.pause() : playerActions.play()}
                      className="control-btn play-pause-btn"
                      title={playerState.isPlaying ? 'Pause (Space)' : 'Play (Space)'}
                    >
                      {playerState.isPlaying ? (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                        </svg>
                      ) : (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M8 5v14l11-7z"/>
                        </svg>
                      )}
                    </button>

                    {/* Next Episode */}
                    {getNextEpisode() && (
                      <button
                        onClick={() => {
                          const nextEp = getNextEpisode();
                          if (nextEp) {
                            actions.setCurrentEpisode(nextEp);
                          }
                        }}
                        className="control-btn"
                        title="Next Episode"
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>
                        </svg>
                      </button>
                    )}

                    {/* Volume Control */}
                    <div className="volume-control">
                      <button
                        onClick={() => playerActions.setVolume(playerState.volume > 0 ? 0 : 1)}
                        className="control-btn"
                        title={`${playerState.volume > 0 ? 'Mute' : 'Unmute'} (M)`}
                      >
                        {playerState.volume === 0 ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                          </svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                          </svg>
                        )}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={playerState.volume}
                        onChange={(e) => playerActions.setVolume(Number(e.target.value))}
                        className="volume-slider"
                      />
                    </div>
                  </div>

                  <div className="controls-right">
                    {/* Playback Speed */}
                    <div className="speed-control">
                      <select
                        value={playerState.playbackSpeed}
                        onChange={(e) => playerActions.setPlaybackSpeed(Number(e.target.value))}
                        className="speed-select"
                        title="Playback Speed"
                      >
                        <option value={0.25}>0.25x</option>
                        <option value={0.5}>0.5x</option>
                        <option value={0.75}>0.75x</option>
                        <option value={1}>1x</option>
                        <option value={1.25}>1.25x</option>
                        <option value={1.5}>1.5x</option>
                        <option value={1.75}>1.75x</option>
                        <option value={2}>2x</option>
                      </select>
                    </div>

                    {/* Quality Selector */}
                    <div className="quality-control">
                      <select
                        value={playerState.quality}
                        onChange={(e) => playerActions.setQuality(e.target.value as any)}
                        className="quality-select"
                        title="Video Quality"
                      >
                        <option value="Auto">Auto</option>
                        <option value="1080p">1080p</option>
                        <option value="720p">720p</option>
                        <option value="480p">480p</option>
                        <option value="360p">360p</option>
                      </select>
                    </div>

                    {/* Feedback Button */}
                    <button
                      onClick={() => setShowFeedback(true)}
                      className="control-btn"
                      title="Episode Feedback"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                      </svg>
                    </button>

                    {/* Fullscreen */}
                    <button
                      onClick={playerActions.toggleFullscreen}
                      className="control-btn"
                      title="Toggle Fullscreen (F)"
                    >
                      {playerState.isFullscreen ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>
                        </svg>
                      ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Episode Navigation */}
          <div className="episode-navigation">
            {getPreviousEpisode() && (
              <button
                onClick={() => {
                  const prevEp = getPreviousEpisode();
                  if (prevEp) actions.setCurrentEpisode(prevEp);
                }}
                className="nav-episode prev"
              >
                <span className="nav-direction">← Previous</span>
                <span className="nav-title">Episode {getPreviousEpisode()?.episodeNumber}</span>
              </button>
            )}

            {getNextEpisode() && (
              <button
                onClick={() => {
                  const nextEp = getNextEpisode();
                  if (nextEp) actions.setCurrentEpisode(nextEp);
                }}
                className="nav-episode next"
              >
                <span className="nav-direction">Next →</span>
                <span className="nav-title">Episode {getNextEpisode()?.episodeNumber}</span>
              </button>
            )}
          </div>
        </div>

        {/* Feedback Form Modal */}
        {showFeedback && (
          <FeedbackForm
            episode={episode}
            onSubmit={handleFeedbackSubmit}
            onClose={() => setShowFeedback(false)}
          />
        )}
      </div>
    </div>
  );
};