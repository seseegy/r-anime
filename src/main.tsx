import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

// Register Service Worker for PWA
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      });

      console.log('SW registered: ', registration);

      // Check for updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                // New update available
                console.log('New content available; please refresh.');

                // Show update notification
                const updateBanner = document.createElement('div');
                updateBanner.className = 'update-banner';
                updateBanner.innerHTML = `
                  <div class="update-content">
                    <span>🔄 Update tersedia! Refresh untuk mendapatkan fitur terbaru.</span>
                    <button onclick="window.location.reload()" class="update-btn">Refresh</button>
                    <button onclick="this.parentElement.parentElement.remove()" class="close-btn">×</button>
                  </div>
                `;
                document.body.appendChild(updateBanner);
              } else {
                // Content cached for first time
                console.log('Content cached for offline use.');
              }
            }
          });
        }
      });
    } catch (error) {
      console.log('SW registration failed: ', error);
    }
  });
}

// Performance monitoring
if (process.env.NODE_ENV === 'production') {
  // Web Vitals monitoring
  import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
    getCLS(console.log);
    getFID(console.log);
    getFCP(console.log);
    getLCP(console.log);
    getTTFB(console.log);
  });
}

// Error tracking
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);

  // In production, send to error tracking service
  if (process.env.NODE_ENV === 'production') {
    // sendErrorToService(event.error);
  }
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);

  // In production, send to error tracking service
  if (process.env.NODE_ENV === 'production') {
    // sendErrorToService(event.reason);
  }
});

// App initialization
const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

// Development hot reload
if (process.env.NODE_ENV === 'development') {
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  );
} else {
  root.render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

// Analytics initialization
if (process.env.NODE_ENV === 'production') {
  // Initialize analytics
  const analytics = {
    page: (path: string) => {
      console.log('Page view:', path);
      // Send to analytics service
    },

    event: (name: string, properties?: Record<string, any>) => {
      console.log('Event:', name, properties);
      // Send to analytics service
    },

    user: (id: string, properties?: Record<string, any>) => {
      console.log('User:', id, properties);
      // Send to analytics service
    }
  };

  // Make analytics available globally
  (window as any).analytics = analytics;

  // Track initial page view
  analytics.page(window.location.pathname);

  // Track route changes
  let currentPath = window.location.pathname;
  new MutationObserver(() => {
    if (window.location.pathname !== currentPath) {
      currentPath = window.location.pathname;
      analytics.page(currentPath);
    }
  }).observe(document, { subtree: true, childList: true });
}

// Console branding
if (process.env.NODE_ENV === 'production') {
  console.log(
    '%c🏴‍☠️ R-Anime',
    'font-size: 24px; font-weight: bold; background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; padding: 10px 0;'
  );
  console.log(
    '%cWebsite streaming One Piece terbaik Indonesia',
    'font-size: 14px; color: #888; margin-bottom: 10px;'
  );
  console.log(
    '%cBuat dengan ❤️ menggunakan React + TypeScript',
    'font-size: 12px; color: #666;'
  );

  console.log('\n🎯 Developer Tools:');
  console.log('• window.analytics - Analytics functions');
  console.log('• rAnimeApp.exportFeedbackData() - Export feedback data');
  console.log('• rAnimeApp.getMappingSuggestions() - Get episode mapping');

  console.log('\n📊 Performance Tips:');
  console.log('• Enable React DevTools for debugging');
  console.log('• Use Network tab to monitor resource loading');
  console.log('• Check Application tab for PWA features');
}