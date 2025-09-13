import React, { useState, useEffect } from 'react';
import './PWAInstallPrompt.css';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export const PWAInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSPrompt, setShowIOSPrompt] = useState(false);

  useEffect(() => {
    // Check if app is already installed
    const checkIfInstalled = () => {
      // Check for standalone mode (PWA is installed)
      if (window.matchMedia('(display-mode: standalone)').matches) {
        setIsInstalled(true);
        return;
      }

      // Check for iOS standalone
      if ((window.navigator as any).standalone) {
        setIsInstalled(true);
        return;
      }

      // Check for Android installed
      if (document.referrer.includes('android-app://')) {
        setIsInstalled(true);
        return;
      }
    };

    // Detect iOS
    const detectIOS = () => {
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
      setIsIOS(isIOSDevice);

      // Show iOS prompt if not installed and not dismissed before
      if (isIOSDevice && !isInstalled) {
        const iosPromptDismissed = localStorage.getItem('r-anime-ios-prompt-dismissed');
        if (!iosPromptDismissed) {
          setTimeout(() => setShowIOSPrompt(true), 3000); // Show after 3 seconds
        }
      }
    };

    checkIfInstalled();
    detectIOS();

    // Listen for beforeinstallprompt event (Android/Chrome)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      setDeferredPrompt(promptEvent);

      // Check if user has dismissed prompt before
      const promptDismissed = localStorage.getItem('r-anime-install-prompt-dismissed');
      if (!promptDismissed && !isInstalled) {
        setTimeout(() => setShowInstallPrompt(true), 5000); // Show after 5 seconds
      }
    };

    // Listen for app installed event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
      console.log('PWA was installed');

      // Track installation
      if ((window as any).analytics) {
        (window as any).analytics.event('pwa_installed', {
          platform: 'android',
          timestamp: new Date().toISOString(),
        });
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isInstalled]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === 'accepted') {
        console.log('User accepted the install prompt');
        setShowInstallPrompt(false);
      } else {
        console.log('User dismissed the install prompt');
        localStorage.setItem('r-anime-install-prompt-dismissed', 'true');
      }

      // Track user choice
      if ((window as any).analytics) {
        (window as any).analytics.event('pwa_install_prompt_response', {
          outcome,
          platform: 'android',
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('Error during PWA installation:', error);
    }

    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowInstallPrompt(false);
    localStorage.setItem('r-anime-install-prompt-dismissed', 'true');

    // Track dismissal
    if ((window as any).analytics) {
      (window as any).analytics.event('pwa_install_prompt_dismissed', {
        platform: 'android',
        timestamp: new Date().toISOString(),
      });
    }
  };

  const handleIOSDismiss = () => {
    setShowIOSPrompt(false);
    localStorage.setItem('r-anime-ios-prompt-dismissed', 'true');

    // Track iOS dismissal
    if ((window as any).analytics) {
      (window as any).analytics.event('pwa_install_prompt_dismissed', {
        platform: 'ios',
        timestamp: new Date().toISOString(),
      });
    }
  };

  // Don't show anything if app is already installed
  if (isInstalled) {
    return null;
  }

  // iOS Install Prompt
  if (isIOS && showIOSPrompt) {
    return (
      <div className="pwa-install-prompt ios-prompt">
        <div className="install-prompt-content">
          <button onClick={handleIOSDismiss} className="dismiss-btn" aria-label="Close">
            ×
          </button>

          <div className="prompt-header">
            <div className="app-icon">🏴‍☠️</div>
            <div className="prompt-text">
              <h3>Install R-Anime</h3>
              <p>Add to your home screen for a better experience</p>
            </div>
          </div>

          <div className="ios-instructions">
            <div className="instruction-step">
              <span className="step-icon">📤</span>
              <span className="step-text">Tap the share button</span>
            </div>
            <div className="instruction-step">
              <span className="step-icon">➕</span>
              <span className="step-text">Select "Add to Home Screen"</span>
            </div>
          </div>

          <div className="prompt-actions">
            <button onClick={handleIOSDismiss} className="btn btn-ghost btn-sm">
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Android/Chrome Install Prompt
  if (showInstallPrompt && deferredPrompt) {
    return (
      <div className="pwa-install-prompt android-prompt">
        <div className="install-prompt-content">
          <button onClick={handleDismiss} className="dismiss-btn" aria-label="Close">
            ×
          </button>

          <div className="prompt-header">
            <div className="app-icon">🏴‍☠️</div>
            <div className="prompt-text">
              <h3>Install R-Anime App</h3>
              <p>Get the best streaming experience with our PWA</p>
            </div>
          </div>

          <div className="prompt-features">
            <div className="feature-item">
              <span className="feature-icon">⚡</span>
              <span>Fast & Offline Ready</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📱</span>
              <span>Native App Experience</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🔄</span>
              <span>Auto Updates</span>
            </div>
          </div>

          <div className="prompt-actions">
            <button onClick={handleInstallClick} className="btn btn-primary">
              <span>⬇️</span>
              Install App
            </button>
            <button onClick={handleDismiss} className="btn btn-ghost">
              Not Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};