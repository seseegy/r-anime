import React, { useState, useEffect } from 'react';
import { HeaderProps } from '@/types';
import { useAppContext } from '@/contexts/AppContext';
import { SearchBar } from '@/components/common/SearchBar';
import './Header.css';

export const Header: React.FC<HeaderProps> = ({
  onMenuToggle,
  isMenuOpen,
  searchValue,
  onSearchChange,
}) => {
  const { state, actions } = useAppContext();
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isMenuOpen && !target.closest('.nav-container')) {
        onMenuToggle();
      }
    };

    if (isMenuOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isMenuOpen, onMenuToggle]);

  const handleQualityChange = (quality: string) => {
    actions.setQuality(quality as any);
  };

  const toggleDarkMode = () => {
    actions.updatePreferences({
      darkMode: !state.userPreferences.darkMode
    });
  };

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
      <nav className="nav-container">
        {/* Logo */}
        <div className="logo-section">
          <div className="logo">
            <span className="logo-icon">🏴‍☠️</span>
            <span className="logo-text">R-Anime</span>
          </div>
          <div className="logo-subtitle">One Piece Streaming</div>
        </div>

        {/* Desktop Navigation */}
        <div className="nav-center">
          <SearchBar
            value={searchValue}
            onChange={onSearchChange}
            placeholder="Cari episode One Piece..."
            showFilters={true}
          />
        </div>

        {/* Desktop Menu */}
        <div className="nav-menu desktop-menu">
          <a href="#beranda" className="nav-link active">
            <span className="nav-icon">🏠</span>
            Beranda
          </a>
          <a href="#episode" className="nav-link">
            <span className="nav-icon">📺</span>
            Episode
          </a>
          <a href="#arc" className="nav-link">
            <span className="nav-icon">📖</span>
            Arc
          </a>

          {/* Quality Selector */}
          <div className="quality-selector">
            <select
              value={state.selectedQuality}
              onChange={(e) => handleQualityChange(e.target.value)}
              className="quality-select"
            >
              <option value="Auto">Auto</option>
              <option value="1080p">1080p</option>
              <option value="720p">720p</option>
              <option value="480p">480p</option>
              <option value="360p">360p</option>
            </select>
          </div>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="theme-toggle"
            title="Toggle Dark Mode"
          >
            {state.userPreferences.darkMode ? '☀️' : '🌙'}
          </button>

          {/* Stats */}
          <div className="nav-stats">
            <span className="stat-item">
              <span className="stat-icon">📊</span>
              <span className="stat-value">{state.episodes.length}</span>
              <span className="stat-label">Episodes</span>
            </span>
          </div>
        </div>

        {/* Mobile Hamburger */}
        <button
          className={`hamburger ${isMenuOpen ? 'active' : ''}`}
          onClick={onMenuToggle}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Mobile Menu */}
        <div className={`nav-menu mobile-menu ${isMenuOpen ? 'active' : ''}`}>
          <div className="mobile-search">
            <SearchBar
              value={searchValue}
              onChange={onSearchChange}
              placeholder="Cari episode..."
              showFilters={false}
            />
          </div>

          <a href="#beranda" className="nav-link" onClick={onMenuToggle}>
            <span className="nav-icon">🏠</span>
            Beranda
          </a>
          <a href="#episode" className="nav-link" onClick={onMenuToggle}>
            <span className="nav-icon">📺</span>
            Episode
          </a>
          <a href="#arc" className="nav-link" onClick={onMenuToggle}>
            <span className="nav-icon">📖</span>
            Arc
          </a>
          <a href="#tentang" className="nav-link" onClick={onMenuToggle}>
            <span className="nav-icon">ℹ️</span>
            Tentang
          </a>

          <div className="mobile-menu-footer">
            <div className="mobile-quality-selector">
              <label>Kualitas:</label>
              <select
                value={state.selectedQuality}
                onChange={(e) => handleQualityChange(e.target.value)}
              >
                <option value="Auto">Auto</option>
                <option value="1080p">1080p HD</option>
                <option value="720p">720p HD</option>
                <option value="480p">480p</option>
                <option value="360p">360p</option>
              </select>
            </div>

            <div className="mobile-theme-toggle">
              <button onClick={toggleDarkMode} className="theme-toggle-mobile">
                {state.userPreferences.darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
              </button>
            </div>

            <div className="mobile-stats">
              <div className="stat-row">
                <span>📺 Total Episode: {state.episodes.length}</span>
              </div>
              <div className="stat-row">
                <span>💬 Feedback: {state.feedback.length}</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Loading Progress Bar */}
      {state.isLoading && (
        <div className="loading-progress">
          <div className="progress-bar">
            <div className="progress-fill"></div>
          </div>
        </div>
      )}
    </header>
  );
};