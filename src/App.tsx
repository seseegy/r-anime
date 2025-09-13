import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from '@/contexts/AppContext';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { PWAInstallPrompt } from '@/components/common/PWAInstallPrompt';
import '@/styles/design-system.css';
import './App.css';

// Lazy loaded pages for code splitting
const HomePage = lazy(() => import('@/pages/HomePage'));
const EpisodePage = lazy(() => import('@/pages/EpisodePage'));
const SearchPage = lazy(() => import('@/pages/SearchPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [isAppReady, setIsAppReady] = useState(false);

  // Initialize app
  useEffect(() => {
    // Load theme from localStorage
    const savedTheme = localStorage.getItem('r-anime-theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }

    // Simulate app initialization
    const initTimer = setTimeout(() => {
      setIsAppReady(true);
    }, 500);

    return () => clearTimeout(initTimer);
  }, []);

  // Update theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('r-anime-theme', theme);
  }, [theme]);

  // Handle menu toggle
  const handleMenuToggle = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // Handle search
  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    // Close menu on mobile when searching
    if (isMenuOpen) {
      setIsMenuOpen(false);
    }
  };

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [window.location.pathname]);

  if (!isAppReady) {
    return (
      <div className="app-loading">
        <div className="loading-container">
          <div className="loading-logo">
            <span className="logo-icon">🏴‍☠️</span>
            <span className="logo-text">R-Anime</span>
          </div>
          <LoadingSpinner size="large" />
          <p>Memuat aplikasi...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <AppProvider>
        <Router>
          <div className="app">
            {/* Header */}
            <Header
              onMenuToggle={handleMenuToggle}
              isMenuOpen={isMenuOpen}
              searchValue={searchValue}
              onSearchChange={handleSearchChange}
            />

            {/* Main Content */}
            <main className="main-content">
              <Suspense
                fallback={
                  <div className="page-loading">
                    <LoadingSpinner size="medium" />
                    <p>Memuat halaman...</p>
                  </div>
                }
              >
                <Routes>
                  {/* Home Page */}
                  <Route
                    path="/"
                    element={<HomePage searchQuery={searchValue} />}
                  />

                  {/* Episode Detail Page */}
                  <Route
                    path="/episode/:episodeNumber"
                    element={<EpisodePage />}
                  />

                  {/* Search Results Page */}
                  <Route
                    path="/search"
                    element={<SearchPage searchQuery={searchValue} />}
                  />

                  {/* About Page */}
                  <Route
                    path="/about"
                    element={<AboutPage />}
                  />

                  {/* Legacy redirects */}
                  <Route
                    path="/episodes"
                    element={<Navigate to="/" replace />}
                  />

                  <Route
                    path="/episode"
                    element={<Navigate to="/" replace />}
                  />

                  {/* 404 Page */}
                  <Route
                    path="*"
                    element={<NotFoundPage />}
                  />
                </Routes>
              </Suspense>
            </main>

            {/* Footer */}
            <Footer />

            {/* PWA Install Prompt */}
            <PWAInstallPrompt />

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
              <div
                className="mobile-menu-overlay"
                onClick={() => setIsMenuOpen(false)}
              />
            )}

            {/* Global Theme Toggle (for development) */}
            {process.env.NODE_ENV === 'development' && (
              <button
                className="dev-theme-toggle"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                title="Toggle Theme (Dev)"
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
            )}
          </div>
        </Router>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;