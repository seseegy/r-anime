import { useCallback } from 'react';
import { UserFeedback, UseFeedbackReturn } from '@/types';
import { useAppContext } from '@/contexts/AppContext';

export const useFeedback = (): UseFeedbackReturn => {
  const { state, actions } = useAppContext();

  const submitFeedback = useCallback(async (feedbackData: Partial<UserFeedback>) => {
    try {
      const completeFeedback: UserFeedback = {
        id: `feedback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        originalIndex: feedbackData.originalIndex || 0,
        episodeNumber: feedbackData.episodeNumber || 0,
        quality: feedbackData.quality || '',
        streamingUrl: feedbackData.streamingUrl || '',
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        screenSize: `${window.screen.width}x${window.screen.height}`,
        rating: feedbackData.rating,
        comment: feedbackData.comment,
        isAccurate: feedbackData.isAccurate,
      };

      actions.addFeedback(completeFeedback);

      // Send to analytics
      trackFeedbackSubmission(completeFeedback);

      console.log('Feedback submitted successfully:', completeFeedback);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      throw error;
    }
  }, [actions]);

  const getFeedbackStats = useCallback(() => {
    const totalFeedback = state.feedback.length;
    const uniqueEpisodes = new Set(state.feedback.map(f => f.episodeNumber)).size;
    const totalEpisodes = state.episodes.length;
    const accuracy = totalEpisodes > 0 ? (uniqueEpisodes / totalEpisodes) * 100 : 0;

    return {
      totalFeedback,
      uniqueEpisodes,
      accuracy: Math.round(accuracy * 10) / 10,
    };
  }, [state.feedback, state.episodes]);

  const exportFeedback = useCallback(() => {
    const stats = getFeedbackStats();
    const exportData = {
      metadata: {
        exportDate: new Date().toISOString(),
        totalEpisodes: state.episodes.length,
        ...stats,
      },
      feedback: state.feedback,
      episodes: state.episodes.map(ep => ({
        id: ep.id,
        episodeNumber: ep.episodeNumber,
        title: ep.title,
        streamingUrl: ep.streamingUrl,
        isWatched: ep.isWatched,
        views: ep.views,
      })),
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `r-anime-feedback-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    console.log('Feedback data exported successfully');
  }, [state.feedback, state.episodes, getFeedbackStats]);

  // Analytics tracking
  const trackFeedbackSubmission = (feedback: UserFeedback) => {
    // In production, send to analytics service
    const analyticsEvent = {
      type: 'feedback_submit',
      episodeNumber: feedback.episodeNumber,
      originalIndex: feedback.originalIndex,
      timestamp: feedback.timestamp,
      quality: feedback.quality,
      rating: feedback.rating,
      hasComment: !!feedback.comment,
    };

    console.log('Analytics - Feedback submitted:', analyticsEvent);

    // Track user engagement
    trackUserEngagement('feedback_submit', {
      episodeNumber: feedback.episodeNumber,
      quality: feedback.quality,
    });
  };

  const trackUserEngagement = (action: string, data: any) => {
    // User engagement tracking
    const engagementData = {
      action,
      timestamp: new Date().toISOString(),
      sessionId: getSessionId(),
      ...data,
    };

    console.log('User engagement:', engagementData);
  };

  const getSessionId = (): string => {
    let sessionId = sessionStorage.getItem('r-anime-session-id');
    if (!sessionId) {
      sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('r-anime-session-id', sessionId);
    }
    return sessionId;
  };

  return {
    feedback: state.feedback,
    submitFeedback,
    getFeedbackStats,
    exportFeedback,
  };
};