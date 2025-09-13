// Types untuk R-Anime Application
export interface Episode {
  id: string;
  episodeNumber: number;
  title: string;
  description: string;
  streamingUrl: string;
  thumbnail?: string;
  quality: VideoQuality;
  duration: string;
  releaseDate?: string;
  arc?: string;
  isWatched?: boolean;
  lastWatchedPosition?: number;
  views?: number;
  rating?: number;
}

export interface BloggerLink {
  url: string;
  token: string;
  index: number;
  quality?: VideoQuality;
  verified?: boolean;
}

export type VideoQuality = 'HD' | '720p' | '1080p' | '480p' | '360p' | 'Auto';

export interface UserFeedback {
  id: string;
  originalIndex: number;
  episodeNumber: number;
  quality?: string;
  streamingUrl: string;
  timestamp: string;
  userAgent: string;
  screenSize: string;
  rating?: number;
  comment?: string;
  isAccurate?: boolean;
}

export interface AppState {
  episodes: Episode[];
  currentEpisode: Episode | null;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedQuality: VideoQuality;
  isPlayerOpen: boolean;
  feedback: UserFeedback[];
  userPreferences: UserPreferences;
}

export interface UserPreferences {
  autoPlay: boolean;
  defaultQuality: VideoQuality;
  showSubtitles: boolean;
  darkMode: boolean;
  playbackSpeed: number;
  volume: number;
  rememberPosition: boolean;
}

export interface SearchFilters {
  query: string;
  quality?: VideoQuality;
  arc?: string;
  episodeRange?: {
    start: number;
    end: number;
  };
  sortBy: 'episode' | 'title' | 'date' | 'rating';
  sortOrder: 'asc' | 'desc';
}

export interface VideoPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackSpeed: number;
  quality: VideoQuality;
  isFullscreen: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AnalyticsEvent {
  type: 'episode_view' | 'episode_complete' | 'feedback_submit' | 'search' | 'quality_change';
  episodeId?: string;
  episodeNumber?: number;
  timestamp: string;
  sessionId: string;
  metadata?: Record<string, any>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Component Props Types
export interface EpisodeCardProps {
  episode: Episode;
  onPlay: (episode: Episode) => void;
  onFavorite?: (episodeId: string) => void;
  isCompact?: boolean;
  showProgress?: boolean;
}

export interface VideoPlayerProps {
  episode: Episode;
  isOpen: boolean;
  onClose: () => void;
  onFeedback: (feedback: Partial<UserFeedback>) => void;
  autoPlay?: boolean;
}

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onFiltersChange?: (filters: SearchFilters) => void;
  placeholder?: string;
  showFilters?: boolean;
}

export interface HeaderProps {
  onMenuToggle: () => void;
  isMenuOpen: boolean;
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export interface FooterProps {
  feedbackCount: number;
  episodeCount: number;
  accuracy: number;
}

// Context Types
export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  actions: {
    setCurrentEpisode: (episode: Episode | null) => void;
    togglePlayer: (isOpen?: boolean) => void;
    addFeedback: (feedback: UserFeedback) => void;
    updatePreferences: (preferences: Partial<UserPreferences>) => void;
    searchEpisodes: (query: string) => void;
    setQuality: (quality: VideoQuality) => void;
    markAsWatched: (episodeId: string, position?: number) => void;
  };
}

export interface EpisodeContextType {
  episodes: Episode[];
  filteredEpisodes: Episode[];
  currentEpisode: Episode | null;
  loadEpisodes: () => Promise<void>;
  getEpisodeById: (id: string) => Episode | undefined;
  getNextEpisode: (currentId: string) => Episode | undefined;
  getPreviousEpisode: (currentId: string) => Episode | undefined;
  searchEpisodes: (filters: SearchFilters) => Episode[];
}

// Action Types for Reducer
export type AppAction =
  | { type: 'SET_EPISODES'; payload: Episode[] }
  | { type: 'SET_CURRENT_EPISODE'; payload: Episode | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_QUALITY'; payload: VideoQuality }
  | { type: 'TOGGLE_PLAYER'; payload?: boolean }
  | { type: 'ADD_FEEDBACK'; payload: UserFeedback }
  | { type: 'UPDATE_PREFERENCES'; payload: Partial<UserPreferences> }
  | { type: 'MARK_AS_WATCHED'; payload: { episodeId: string; position?: number } }
  | { type: 'UPDATE_EPISODE'; payload: { id: string; updates: Partial<Episode> } };

// Hook Return Types
export interface UseEpisodesReturn {
  episodes: Episode[];
  filteredEpisodes: Episode[];
  isLoading: boolean;
  error: string | null;
  searchEpisodes: (filters: SearchFilters) => void;
  loadMore: () => void;
  hasMore: boolean;
}

export interface UseVideoPlayerReturn {
  playerState: VideoPlayerState;
  actions: {
    play: () => void;
    pause: () => void;
    seek: (time: number) => void;
    setVolume: (volume: number) => void;
    setPlaybackSpeed: (speed: number) => void;
    setQuality: (quality: VideoQuality) => void;
    toggleFullscreen: () => void;
  };
}

export interface UseFeedbackReturn {
  feedback: UserFeedback[];
  submitFeedback: (feedback: Partial<UserFeedback>) => Promise<void>;
  getFeedbackStats: () => {
    totalFeedback: number;
    uniqueEpisodes: number;
    accuracy: number;
  };
  exportFeedback: () => void;
}

// API Types
export interface EpisodeApiResponse extends ApiResponse<Episode[]> {}
export interface FeedbackApiResponse extends ApiResponse<UserFeedback> {}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Nullable<T> = T | null;
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;