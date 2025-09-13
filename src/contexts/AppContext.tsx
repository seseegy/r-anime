import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AppState, AppAction, AppContextType, UserPreferences, VideoQuality } from '@/types';

// Initial State
const initialUserPreferences: UserPreferences = {
  autoPlay: true,
  defaultQuality: 'HD' as VideoQuality,
  showSubtitles: false,
  darkMode: true,
  playbackSpeed: 1,
  volume: 1,
  rememberPosition: true,
};

const initialState: AppState = {
  episodes: [],
  currentEpisode: null,
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedQuality: 'HD' as VideoQuality,
  isPlayerOpen: false,
  feedback: [],
  userPreferences: initialUserPreferences,
};

// App Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_EPISODES':
      return { ...state, episodes: action.payload, isLoading: false };

    case 'SET_CURRENT_EPISODE':
      return { ...state, currentEpisode: action.payload };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };

    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };

    case 'SET_QUALITY':
      return {
        ...state,
        selectedQuality: action.payload,
        userPreferences: { ...state.userPreferences, defaultQuality: action.payload }
      };

    case 'TOGGLE_PLAYER':
      return {
        ...state,
        isPlayerOpen: action.payload !== undefined ? action.payload : !state.isPlayerOpen
      };

    case 'ADD_FEEDBACK':
      const newFeedback = [...state.feedback, action.payload];
      return { ...state, feedback: newFeedback };

    case 'UPDATE_PREFERENCES':
      return {
        ...state,
        userPreferences: { ...state.userPreferences, ...action.payload }
      };

    case 'MARK_AS_WATCHED':
      const updatedEpisodes = state.episodes.map(episode =>
        episode.id === action.payload.episodeId
          ? {
              ...episode,
              isWatched: true,
              lastWatchedPosition: action.payload.position
            }
          : episode
      );
      return { ...state, episodes: updatedEpisodes };

    case 'UPDATE_EPISODE':
      const episodeUpdates = state.episodes.map(episode =>
        episode.id === action.payload.id
          ? { ...episode, ...action.payload.updates }
          : episode
      );
      return { ...state, episodes: episodeUpdates };

    default:
      return state;
  }
}

// Create Context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Context Provider Component
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load initial data and preferences from localStorage
  useEffect(() => {
    // Load user preferences
    const savedPreferences = localStorage.getItem('r-anime-preferences');
    if (savedPreferences) {
      try {
        const preferences = JSON.parse(savedPreferences);
        dispatch({ type: 'UPDATE_PREFERENCES', payload: preferences });
      } catch (error) {
        console.warn('Failed to load preferences:', error);
      }
    }

    // Load feedback data
    const savedFeedback = localStorage.getItem('r-anime-feedback');
    if (savedFeedback) {
      try {
        const feedback = JSON.parse(savedFeedback);
        feedback.forEach((f: any) => {
          dispatch({ type: 'ADD_FEEDBACK', payload: f });
        });
      } catch (error) {
        console.warn('Failed to load feedback:', error);
      }
    }

    // Load episodes from blogger links
    loadEpisodesFromBloggerLinks();
  }, []);

  // Save preferences to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('r-anime-preferences', JSON.stringify(state.userPreferences));
  }, [state.userPreferences]);

  // Save feedback to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('r-anime-feedback', JSON.stringify(state.feedback));
  }, [state.feedback]);

  const loadEpisodesFromBloggerLinks = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      // Fetch blogger links
      const response = await fetch('/blogger_links_simple.json');
      if (!response.ok) {
        throw new Error('Failed to load blogger links');
      }

      const bloggerLinks: string[] = await response.json();

      // Convert blogger links to episodes
      const episodes = bloggerLinks.map((link, index) => ({
        id: `episode-${index + 1}`,
        episodeNumber: index + 1,
        title: `One Piece Episode ${index + 1}`,
        description: `Petualangan Luffy dan kru Topi Jerami berlanjut di episode ${index + 1}`,
        streamingUrl: link,
        quality: 'HD' as VideoQuality,
        duration: '23-24 menit',
        isWatched: false,
        views: 0,
        rating: 0,
      }));

      dispatch({ type: 'SET_EPISODES', payload: episodes });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load episodes' });
      console.error('Error loading episodes:', error);
    }
  };

  // Action creators
  const actions = {
    setCurrentEpisode: (episode: any) => {
      dispatch({ type: 'SET_CURRENT_EPISODE', payload: episode });
    },

    togglePlayer: (isOpen?: boolean) => {
      dispatch({ type: 'TOGGLE_PLAYER', payload: isOpen });
    },

    addFeedback: (feedback: any) => {
      const feedbackWithId = {
        ...feedback,
        id: `feedback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_FEEDBACK', payload: feedbackWithId });

      // Send to analytics/server
      sendFeedbackToServer(feedbackWithId);
    },

    updatePreferences: (preferences: Partial<UserPreferences>) => {
      dispatch({ type: 'UPDATE_PREFERENCES', payload: preferences });
    },

    searchEpisodes: (query: string) => {
      dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
    },

    setQuality: (quality: VideoQuality) => {
      dispatch({ type: 'SET_QUALITY', payload: quality });
    },

    markAsWatched: (episodeId: string, position?: number) => {
      dispatch({ type: 'MARK_AS_WATCHED', payload: { episodeId, position } });

      // Track analytics
      trackEpisodeView(episodeId, position);
    },
  };

  const sendFeedbackToServer = async (feedback: any) => {
    try {
      // In production, send to actual API
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedback),
      });
    } catch (error) {
      console.log('Feedback stored locally, will sync when server available');
    }
  };

  const trackEpisodeView = (episodeId: string, position?: number) => {
    // Analytics tracking
    console.log('Episode viewed:', { episodeId, position, timestamp: Date.now() });
  };

  const contextValue: AppContextType = {
    state,
    dispatch,
    actions,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the App Context
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export default AppContext;