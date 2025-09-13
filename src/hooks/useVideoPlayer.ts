import { useState, useEffect, useCallback, useRef } from 'react';
import { VideoPlayerState, UseVideoPlayerReturn, VideoQuality } from '@/types';
import { useAppContext } from '@/contexts/AppContext';

const initialPlayerState: VideoPlayerState = {
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  playbackSpeed: 1,
  quality: 'HD',
  isFullscreen: false,
  isLoading: false,
  error: null,
};

export const useVideoPlayer = (): UseVideoPlayerReturn => {
  const { state, actions } = useAppContext();
  const [playerState, setPlayerState] = useState<VideoPlayerState>(initialPlayerState);
  const playerRef = useRef<HTMLIFrameElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize player state from user preferences
  useEffect(() => {
    setPlayerState(prev => ({
      ...prev,
      volume: state.userPreferences.volume,
      playbackSpeed: state.userPreferences.playbackSpeed,
      quality: state.userPreferences.defaultQuality,
    }));
  }, [state.userPreferences]);

  // Track video progress
  const startProgressTracking = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      if (playerState.isPlaying && state.currentEpisode) {
        setPlayerState(prev => ({
          ...prev,
          currentTime: prev.currentTime + 1,
        }));

        // Save progress if remember position is enabled
        if (state.userPreferences.rememberPosition && state.currentEpisode) {
          actions.markAsWatched(state.currentEpisode.id, playerState.currentTime);
        }
      }
    }, 1000);
  }, [playerState.isPlaying, state.currentEpisode, state.userPreferences.rememberPosition, actions]);

  // Stop progress tracking
  const stopProgressTracking = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Player actions
  const play = useCallback(() => {
    setPlayerState(prev => ({ ...prev, isPlaying: true }));
    startProgressTracking();
  }, [startProgressTracking]);

  const pause = useCallback(() => {
    setPlayerState(prev => ({ ...prev, isPlaying: false }));
    stopProgressTracking();
  }, [stopProgressTracking]);

  const seek = useCallback((time: number) => {
    setPlayerState(prev => ({
      ...prev,
      currentTime: Math.max(0, Math.min(time, prev.duration)),
    }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    const newVolume = Math.max(0, Math.min(1, volume));
    setPlayerState(prev => ({ ...prev, volume: newVolume }));
    actions.updatePreferences({ volume: newVolume });
  }, [actions]);

  const setPlaybackSpeed = useCallback((speed: number) => {
    const validSpeeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
    const newSpeed = validSpeeds.includes(speed) ? speed : 1;
    setPlayerState(prev => ({ ...prev, playbackSpeed: newSpeed }));
    actions.updatePreferences({ playbackSpeed: newSpeed });
  }, [actions]);

  const setQuality = useCallback((quality: VideoQuality) => {
    setPlayerState(prev => ({ ...prev, quality }));
    actions.setQuality(quality);
  }, [actions]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      playerRef.current?.requestFullscreen();
      setPlayerState(prev => ({ ...prev, isFullscreen: true }));
    } else {
      document.exitFullscreen();
      setPlayerState(prev => ({ ...prev, isFullscreen: false }));
    }
  }, []);

  // Handle fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setPlayerState(prev => ({
        ...prev,
        isFullscreen: !!document.fullscreenElement,
      }));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Auto-play when episode changes
  useEffect(() => {
    if (state.currentEpisode && state.userPreferences.autoPlay) {
      setPlayerState(prev => ({
        ...prev,
        isLoading: true,
        error: null,
        currentTime: state.currentEpisode?.lastWatchedPosition || 0,
      }));

      // Simulate loading time
      setTimeout(() => {
        setPlayerState(prev => ({ ...prev, isLoading: false }));
        if (state.userPreferences.autoPlay) {
          play();
        }
      }, 1000);
    }
  }, [state.currentEpisode, state.userPreferences.autoPlay, play]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopProgressTracking();
    };
  }, [stopProgressTracking]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      if (!state.isPlayerOpen) return;

      switch (event.key) {
        case ' ':
          event.preventDefault();
          playerState.isPlaying ? pause() : play();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          seek(playerState.currentTime - 10);
          break;
        case 'ArrowRight':
          event.preventDefault();
          seek(playerState.currentTime + 10);
          break;
        case 'ArrowUp':
          event.preventDefault();
          setVolume(playerState.volume + 0.1);
          break;
        case 'ArrowDown':
          event.preventDefault();
          setVolume(playerState.volume - 0.1);
          break;
        case 'f':
          event.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
          event.preventDefault();
          setVolume(playerState.volume > 0 ? 0 : 1);
          break;
      }
    };

    document.addEventListener('keydown', handleKeydown);
    return () => {
      document.removeEventListener('keydown', handleKeydown);
    };
  }, [state.isPlayerOpen, playerState, play, pause, seek, setVolume, toggleFullscreen]);

  return {
    playerState,
    actions: {
      play,
      pause,
      seek,
      setVolume,
      setPlaybackSpeed,
      setQuality,
      toggleFullscreen,
    },
  };
};