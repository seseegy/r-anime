import React from 'react';
import { FooterProps } from '@/types';
import { useFeedback } from '@/hooks/useFeedback';
import './Footer.css';

export const Footer: React.FC<FooterProps> = ({
  feedbackCount,
  episodeCount,
  accuracy
}) => {
  const { exportFeedback } = useFeedback();

  const currentYear = new Date().getFullYear();

  const handleExportFeedback = () => {
    exportFeedback();
  };

  return (
    <footer className="footer">
      <div className="container">
        {/* Main Footer Content */}
        <div className="footer-content">
          {/* Brand Section */}
          <div className="footer-section">
            <div className="footer-brand">
              <h3 className="brand-name">
                <span className="brand-icon">🏴‍☠️</span>
                R-Anime
              </h3>
              <p className="brand-description">
                Website streaming One Piece terbaik Indonesia dengan pengalaman mobile yang sempurna
                dan sistem feedback real-time untuk developer.
              </p>
            </div>
          </div>

          {/* Statistics Section */}
          <div className="footer-section">
            <h4 className="footer-title">📊 Statistik</h4>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-number">{episodeCount}</span>
                <span className="stat-label">Total Episode</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{feedbackCount}</span>
                <span className="stat-label">User Feedback</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{accuracy}%</span>
                <span className="stat-label">Akurasi Episode</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h4 className="footer-title">🔗 Quick Links</h4>
            <ul className="footer-links">
              <li>
                <a href="#beranda" className="footer-link">
                  <span className="link-icon">🏠</span>
                  Beranda
                </a>
              </li>
              <li>
                <a href="#search" className="footer-link">
                  <span className="link-icon">🔍</span>
                  Cari Episode
                </a>
              </li>
              <li>
                <a href="#about" className="footer-link">
                  <span className="link-icon">ℹ️</span>
                  Tentang
                </a>
              </li>
              <li>
                <button onClick={handleExportFeedback} className="footer-link">
                  <span className="link-icon">📊</span>
                  Export Data
                </button>
              </li>
            </ul>
          </div>

          {/* Developer Section */}
          <div className="footer-section">
            <h4 className="footer-title">👨‍💻 Developer</h4>
            <div className="developer-info">
              <p className="developer-note">
                Website ini menggunakan sistem feedback real-time untuk memvalidasi
                episode mapping dan meningkatkan akurasi.
              </p>
              <div className="developer-actions">
                <button
                  onClick={() => {
                    console.log('Developer tools opened');
                    alert('Check console for developer tools info');
                  }}
                  className="dev-btn"
                >
                  🛠️ Developer Tools
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <div className="tech-stack">
          <h4 className="tech-title">⚡ Dibuat dengan teknologi modern:</h4>
          <div className="tech-badges">
            <span className="tech-badge">React 18</span>
            <span className="tech-badge">TypeScript</span>
            <span className="tech-badge">Vite</span>
            <span className="tech-badge">PWA</span>
            <span className="tech-badge">Mobile-First</span>
            <span className="tech-badge">Responsive</span>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <div className="copyright">
              <p>
                &copy; {currentYear} R-Anime. Website streaming anime terbaik Indonesia.
              </p>
              <p className="made-with-love">
                Dibuat dengan ❤️ untuk penggemar One Piece di Indonesia
              </p>
            </div>

            <div className="footer-meta">
              <div className="build-info">
                <span>🚀 Production Ready</span>
                <span>•</span>
                <span>📱 PWA Enabled</span>
                <span>•</span>
                <span>⚡ Fast Loading</span>
              </div>
            </div>
          </div>

          {/* Social Links (Optional) */}
          <div className="social-links">
            <a
              href="https://github.com/yourusername/r-anime"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
              title="GitHub Repository"
            >
              <span>💻</span>
            </a>
            <a
              href="https://t.me/ranime_support"
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
              title="Telegram Support"
            >
              <span>💬</span>
            </a>
            <a
              href="mailto:developer@r-anime.com"
              className="social-link"
              title="Email Developer"
            >
              <span>📧</span>
            </a>
          </div>
        </div>

        {/* Legal Notice */}
        <div className="legal-notice">
          <p>
            <strong>⚠️ Disclaimer:</strong> Website ini dibuat untuk tujuan edukasi dan demonstrasi teknologi.
            Semua konten streaming berasal dari sumber publik yang tersedia.
            Kami tidak menyimpan file video apapun di server kami.
          </p>
        </div>
      </div>
    </footer>
  );
};