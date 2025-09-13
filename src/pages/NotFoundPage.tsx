import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
import './NotFoundPage.css';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppContext();
  const [countdown, setCountdown] = useState(10);
  const [autoRedirect, setAutoRedirect] = useState(true);

  // Auto redirect countdown
  useEffect(() => {
    if (!autoRedirect) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          navigate('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate, autoRedirect]);

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoSearch = () => {
    navigate('/search');
  };

  const handleGoBack = () => {
    window.history.back();
  };

  const handleRandomEpisode = () => {
    if (state.episodes.length > 0) {
      const randomIndex = Math.floor(Math.random() * state.episodes.length);
      const randomEpisode = state.episodes[randomIndex];
      navigate(`/episode/${randomEpisode.episodeNumber}`);
    } else {
      navigate('/');
    }
  };

  const toggleAutoRedirect = () => {
    setAutoRedirect(!autoRedirect);
    if (autoRedirect) {
      setCountdown(10); // Reset countdown when disabling
    }
  };

  const quickLinks = [
    { name: 'Episode 1', path: '/episode/1', icon: '🎬' },
    { name: 'Episode 1000', path: '/episode/1000', icon: '🔥' },
    { name: 'Episode Terbaru', path: '/episode/' + (state.episodes.length || 1100), icon: '⭐' },
    { name: 'Wano Arc', path: '/search?q=Wano', icon: '⚔️' },
    { name: 'Marineford', path: '/search?q=Marineford', icon: '⚓' },
    { name: 'Gear 5', path: '/search?q=Gear 5', icon: '⚡' },
  ];

  const errorMessages = [
    "Sepertinya Anda tersesat di Grand Line!",
    "Halaman yang Anda cari tidak ada di Thousand Sunny!",
    "Kayaknya Nami salah navigasi nih...",
    "Robin belum menemukan poneglyph halaman ini!",
    "Sanji lupa masak halaman ini!",
    "Zoro kesasar lagi, halaman ini hilang!",
  ];

  const [currentMessage] = useState(
    errorMessages[Math.floor(Math.random() * errorMessages.length)]
  );

  return (
    <div className="not-found-page">
      <div className="container">
        <div className="not-found-content">
          {/* Error Header */}
          <div className="error-header">
            <div className="error-animation">
              <div className="error-icon">🏴‍☠️</div>
              <div className="error-waves">
                <div className="wave wave-1"></div>
                <div className="wave wave-2"></div>
                <div className="wave wave-3"></div>
              </div>
            </div>

            <div className="error-code">404</div>
            <h1 className="error-title">Halaman Tidak Ditemukan</h1>
            <p className="error-subtitle">{currentMessage}</p>
          </div>

          {/* Auto Redirect Section */}
          {autoRedirect && (
            <div className="auto-redirect">
              <div className="redirect-info">
                <p>
                  Otomatis kembali ke beranda dalam{' '}
                  <span className="countdown">{countdown}</span> detik
                </p>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${((10 - countdown) / 10) * 100}%` }}
                  ></div>
                </div>
              </div>
              <button
                onClick={toggleAutoRedirect}
                className="btn btn-ghost btn-sm"
              >
                Batalkan
              </button>
            </div>
          )}

          {/* Main Actions */}
          <div className="main-actions">
            <button
              onClick={handleGoHome}
              className="btn btn-primary btn-lg"
            >
              <span>🏠</span>
              Kembali ke Beranda
            </button>

            <button
              onClick={handleGoSearch}
              className="btn btn-secondary btn-lg"
            >
              <span>🔍</span>
              Cari Episode
            </button>

            <button
              onClick={handleGoBack}
              className="btn btn-ghost btn-lg"
            >
              <span>◀️</span>
              Halaman Sebelumnya
            </button>
          </div>

          {/* Quick Links */}
          <div className="quick-links-section">
            <h3>Atau coba halaman populer ini:</h3>
            <div className="quick-links">
              {quickLinks.map((link, index) => (
                <button
                  key={index}
                  onClick={() => navigate(link.path)}
                  className="quick-link"
                >
                  <span className="link-icon">{link.icon}</span>
                  <span className="link-text">{link.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Random Episode */}
          <div className="random-section">
            <h3>Tidak tahu mau nonton apa?</h3>
            <button
              onClick={handleRandomEpisode}
              className="btn btn-special btn-lg"
            >
              <span>🎲</span>
              Episode Random
            </button>
            <p className="random-subtitle">
              Biar kami yang pilihkan episode One Piece secara acak untuk Anda!
            </p>
          </div>

          {/* Help Section */}
          <div className="help-section">
            <h3>Butuh bantuan?</h3>
            <div className="help-grid">
              <div className="help-card">
                <div className="help-icon">🔍</div>
                <h4>Cari Episode</h4>
                <p>Gunakan fitur pencarian untuk menemukan episode spesifik</p>
                <button
                  onClick={handleGoSearch}
                  className="help-btn"
                >
                  Buka Pencarian
                </button>
              </div>

              <div className="help-card">
                <div className="help-icon">📝</div>
                <h4>Tentang R-Anime</h4>
                <p>Pelajari lebih lanjut tentang platform streaming kami</p>
                <button
                  onClick={() => navigate('/about')}
                  className="help-btn"
                >
                  Baca Selengkapnya
                </button>
              </div>

              <div className="help-card">
                <div className="help-icon">💬</div>
                <h4>Laporkan Masalah</h4>
                <p>Bantu kami perbaiki dengan melaporkan link yang rusak</p>
                <button
                  onClick={() => window.location.href = 'mailto:support@r-anime.com?subject=404 Error Report&body=Halaman yang tidak ditemukan: ' + window.location.href}
                  className="help-btn"
                >
                  Kirim Laporan
                </button>
              </div>
            </div>
          </div>

          {/* Fun Facts */}
          <div className="fun-facts">
            <h3>Tahukah Anda?</h3>
            <div className="facts-carousel">
              <div className="fact-card">
                <div className="fact-icon">📊</div>
                <h4>Statistik R-Anime</h4>
                <ul>
                  <li>Lebih dari 1000+ episode tersedia</li>
                  <li>Streaming dalam kualitas HD</li>
                  <li>Update episode terbaru setiap minggu</li>
                  <li>100% gratis tanpa registrasi</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Footer Info */}
          <div className="error-footer">
            <div className="footer-content">
              <div className="site-info">
                <strong>R-Anime</strong> - Platform streaming One Piece terbaik Indonesia
              </div>
              <div className="error-time">
                Error terjadi pada: {new Date().toLocaleString('id-ID')}
              </div>
              {!autoRedirect && (
                <button
                  onClick={toggleAutoRedirect}
                  className="btn btn-ghost btn-sm"
                >
                  Aktifkan Auto Redirect
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;