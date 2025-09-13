import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
import { VideoPlayer } from '@/components/player/VideoPlayer';
import { Episode } from '@/types';
import './EpisodePage.css';

const EpisodePage: React.FC = () => {
  const { episodeNumber } = useParams<{ episodeNumber: string }>();
  const navigate = useNavigate();
  const { state, actions } = useAppContext();
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Find episode by number
  useEffect(() => {
    if (!episodeNumber) {
      setError('Nomor episode tidak valid');
      setIsLoading(false);
      return;
    }

    const episodeNum = parseInt(episodeNumber);
    if (isNaN(episodeNum) || episodeNum < 1 || episodeNum > 2218) {
      setError('Nomor episode harus antara 1-2218');
      setIsLoading(false);
      return;
    }

    // Wait for episodes to load if not loaded yet
    if (state.episodes.length === 0) {
      setIsLoading(true);
      return;
    }

    const foundEpisode = state.episodes.find(ep => ep.episodeNumber === episodeNum);
    if (foundEpisode) {
      setEpisode(foundEpisode);
      actions.setCurrentEpisode(foundEpisode);
      actions.togglePlayer(true);
      setError(null);
    } else {
      setError(`Episode ${episodeNum} tidak ditemukan`);
    }

    setIsLoading(false);
  }, [episodeNumber, state.episodes, actions]);

  // Handle feedback submission
  const handleFeedbackSubmit = (feedback: any) => {
    actions.addFeedback(feedback);
  };

  // Handle player close - navigate back to home
  const handlePlayerClose = () => {
    actions.togglePlayer(false);
    navigate('/');
  };

  // Get adjacent episodes
  const getAdjacentEpisodes = () => {
    if (!episode) return { previous: null, next: null };

    const currentNum = episode.episodeNumber;
    const previous = state.episodes.find(ep => ep.episodeNumber === currentNum - 1);
    const next = state.episodes.find(ep => ep.episodeNumber === currentNum + 1);

    return { previous, next };
  };

  const { previous, next } = getAdjacentEpisodes();

  if (isLoading) {
    return (
      <div className="episode-page loading">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Memuat episode {episodeNumber}...</p>
        </div>
      </div>
    );
  }

  if (error || !episode) {
    return (
      <div className="episode-page error">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h1>Episode Tidak Ditemukan</h1>
          <p>{error || 'Episode yang Anda cari tidak tersedia'}</p>

          <div className="error-actions">
            <button onClick={() => navigate('/')} className="btn btn-primary">
              🏠 Kembali ke Beranda
            </button>

            <button
              onClick={() => {
                const randomNum = Math.floor(Math.random() * state.episodes.length) + 1;
                navigate(`/episode/${randomNum}`);
              }}
              className="btn btn-secondary"
            >
              🎲 Episode Random
            </button>
          </div>

          <div className="suggestions">
            <h3>Episode Populer:</h3>
            <div className="suggestion-links">
              <button onClick={() => navigate('/episode/1')} className="suggestion-btn">
                Episode 1 - Petualangan Dimulai
              </button>
              <button onClick={() => navigate('/episode/1000')} className="suggestion-btn">
                Episode 1000 - Milestone Spesial
              </button>
              <button onClick={() => navigate('/episode/1015')} className="suggestion-btn">
                Episode 1015 - Wano Arc
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="episode-page">
      {/* Episode Info Header */}
      <div className="episode-header">
        <div className="container">
          <div className="episode-breadcrumb">
            <button onClick={() => navigate('/')} className="breadcrumb-link">
              🏠 Beranda
            </button>
            <span className="breadcrumb-separator">›</span>
            <span className="breadcrumb-current">Episode {episode.episodeNumber}</span>
          </div>

          <div className="episode-title-section">
            <h1 className="episode-title">{episode.title}</h1>
            <div className="episode-meta">
              <span className="meta-item">
                <span className="meta-icon">📺</span>
                Episode {episode.episodeNumber}
              </span>
              <span className="meta-item">
                <span className="meta-icon">⏱️</span>
                {episode.duration}
              </span>
              <span className="meta-item">
                <span className="meta-icon">🎬</span>
                {episode.quality}
              </span>
              {episode.views && (
                <span className="meta-item">
                  <span className="meta-icon">👀</span>
                  {episode.views} views
                </span>
              )}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="episode-navigation">
            {previous && (
              <button
                onClick={() => navigate(`/episode/${previous.episodeNumber}`)}
                className="nav-btn prev-btn"
              >
                <span className="nav-icon">⬅️</span>
                <div className="nav-text">
                  <span className="nav-label">Episode Sebelumnya</span>
                  <span className="nav-title">Episode {previous.episodeNumber}</span>
                </div>
              </button>
            )}

            <div className="nav-center">
              <button
                onClick={() => navigate('/')}
                className="btn btn-ghost"
              >
                📋 Lihat Semua Episode
              </button>
            </div>

            {next && (
              <button
                onClick={() => navigate(`/episode/${next.episodeNumber}`)}
                className="nav-btn next-btn"
              >
                <div className="nav-text">
                  <span className="nav-label">Episode Selanjutnya</span>
                  <span className="nav-title">Episode {next.episodeNumber}</span>
                </div>
                <span className="nav-icon">➡️</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Episode Description */}
      <div className="episode-content">
        <div className="container">
          <div className="episode-description">
            <h2>Deskripsi Episode</h2>
            <p>{episode.description}</p>

            {episode.arc && (
              <div className="episode-arc">
                <span className="arc-label">Arc/Saga:</span>
                <span className="arc-name">{episode.arc}</span>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="quick-actions">
            <button
              onClick={() => actions.togglePlayer(true)}
              className="btn btn-primary btn-lg"
            >
              <span>▶️</span>
              Tonton Episode
            </button>

            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: episode.title,
                    text: `Nonton ${episode.title} di R-Anime`,
                    url: window.location.href
                  });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Link episode berhasil disalin!');
                }
              }}
              className="btn btn-secondary"
            >
              <span>🔗</span>
              Share Episode
            </button>

            <button
              onClick={() => {
                const randomNum = Math.floor(Math.random() * state.episodes.length) + 1;
                navigate(`/episode/${randomNum}`);
              }}
              className="btn btn-ghost"
            >
              <span>🎲</span>
              Episode Random
            </button>
          </div>
        </div>
      </div>

      {/* Video Player */}
      <VideoPlayer
        episode={episode}
        isOpen={state.isPlayerOpen}
        onClose={handlePlayerClose}
        onFeedback={handleFeedbackSubmit}
        autoPlay={true}
      />
    </div>
  );
};

export default EpisodePage;