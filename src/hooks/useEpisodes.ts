import { useState, useEffect, useMemo, useCallback } from 'react';
import { Episode, SearchFilters, UseEpisodesReturn } from '@/types';
import { useAppContext } from '@/contexts/AppContext';

const EPISODES_PER_PAGE = 50;

export const useEpisodes = (): UseEpisodesReturn => {
  const { state } = useAppContext();
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    sortBy: 'episode',
    sortOrder: 'asc',
  });

  // Filter episodes based on search criteria
  const filteredEpisodes = useMemo(() => {
    let filtered = [...state.episodes];

    // Text search
    if (filters.query) {
      const query = filters.query.toLowerCase();
      filtered = filtered.filter(episode =>
        episode.title.toLowerCase().includes(query) ||
        episode.description.toLowerCase().includes(query) ||
        episode.episodeNumber.toString().includes(query)
      );
    }

    // Quality filter
    if (filters.quality) {
      filtered = filtered.filter(episode => episode.quality === filters.quality);
    }

    // Arc filter
    if (filters.arc) {
      filtered = filtered.filter(episode => episode.arc === filters.arc);
    }

    // Episode range filter
    if (filters.episodeRange) {
      filtered = filtered.filter(episode =>
        episode.episodeNumber >= filters.episodeRange!.start &&
        episode.episodeNumber <= filters.episodeRange!.end
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (filters.sortBy) {
        case 'episode':
          comparison = a.episodeNumber - b.episodeNumber;
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'date':
          const dateA = new Date(a.releaseDate || 0).getTime();
          const dateB = new Date(b.releaseDate || 0).getTime();
          comparison = dateA - dateB;
          break;
        case 'rating':
          comparison = (a.rating || 0) - (b.rating || 0);
          break;
        default:
          comparison = 0;
      }

      return filters.sortOrder === 'desc' ? -comparison : comparison;
    });

    return filtered;
  }, [state.episodes, filters]);

  // Paginated episodes
  const paginatedEpisodes = useMemo(() => {
    const startIndex = 0;
    const endIndex = currentPage * EPISODES_PER_PAGE;
    return filteredEpisodes.slice(startIndex, endIndex);
  }, [filteredEpisodes, currentPage]);

  // Search function
  const searchEpisodes = useCallback((newFilters: SearchFilters) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page when searching
  }, []);

  // Load more episodes (infinite scroll)
  const loadMore = useCallback(() => {
    if (currentPage * EPISODES_PER_PAGE < filteredEpisodes.length) {
      setCurrentPage(prev => prev + 1);
    }
  }, [currentPage, filteredEpisodes.length]);

  // Check if there are more episodes to load
  const hasMore = useMemo(() => {
    return currentPage * EPISODES_PER_PAGE < filteredEpisodes.length;
  }, [currentPage, filteredEpisodes.length]);

  // Update search query from context
  useEffect(() => {
    if (state.searchQuery !== filters.query) {
      setFilters(prev => ({ ...prev, query: state.searchQuery }));
    }
  }, [state.searchQuery, filters.query]);

  return {
    episodes: state.episodes,
    filteredEpisodes: paginatedEpisodes,
    isLoading: state.isLoading,
    error: state.error,
    searchEpisodes,
    loadMore,
    hasMore,
  };
};