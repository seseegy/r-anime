import React, { useState, useEffect } from 'react';
import { Episode, UserFeedback } from '@/types';
import './FeedbackForm.css';

interface FeedbackFormProps {
  episode: Episode;
  onSubmit: (feedback: Partial<UserFeedback>) => void;
  onClose: () => void;
}

export const FeedbackForm: React.FC<FeedbackFormProps> = ({
  episode,
  onSubmit,
  onClose,
}) => {
  const [formData, setFormData] = useState({
    episodeNumber: episode.episodeNumber,
    quality: episode.quality,
    rating: 5,
    comment: '',
    isAccurate: true,
    videoIssues: [] as string[],
    audioIssues: [] as string[],
    subtitleIssues: [] as string[],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Video quality options
  const qualityOptions = ['360p', '480p', '720p', '1080p', 'Auto'];

  // Issue categories
  const videoIssueOptions = [
    'Video tidak dapat diputar',
    'Kualitas rendah',
    'Video terputus-putus',
    'Audio tidak sinkron',
    'Video buram',
    'Video terpotong',
  ];

  const audioIssueOptions = [
    'Tidak ada suara',
    'Suara terlalu kecil',
    'Suara pecah',
    'Audio delay',
    'Bahasa tidak sesuai',
  ];

  const subtitleIssueOptions = [
    'Tidak ada subtitle',
    'Subtitle tidak sinkron',
    'Subtitle salah',
    'Subtitle terpotong',
    'Font tidak jelas',
  ];

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    // Validation
    const newErrors: Record<string, string> = {};

    if (!formData.episodeNumber || formData.episodeNumber < 1 || formData.episodeNumber > 2218) {
      newErrors.episodeNumber = 'Nomor episode harus antara 1-2218';
    }

    if (formData.rating < 1 || formData.rating > 5) {
      newErrors.rating = 'Rating harus antara 1-5';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const feedbackData: Partial<UserFeedback> = {
        episodeNumber: formData.episodeNumber,
        quality: formData.quality,
        rating: formData.rating,
        comment: formData.comment.trim() || undefined,
        isAccurate: formData.isAccurate,
      };

      // Add issue details to comment if any
      const issues = [];
      if (formData.videoIssues.length > 0) {
        issues.push(`Video Issues: ${formData.videoIssues.join(', ')}`);
      }
      if (formData.audioIssues.length > 0) {
        issues.push(`Audio Issues: ${formData.audioIssues.join(', ')}`);
      }
      if (formData.subtitleIssues.length > 0) {
        issues.push(`Subtitle Issues: ${formData.subtitleIssues.join(', ')}`);
      }

      if (issues.length > 0) {
        const issueText = issues.join('; ');
        feedbackData.comment = formData.comment
          ? `${formData.comment}\n\nIssues: ${issueText}`
          : issueText;
      }

      await onSubmit(feedbackData);
    } catch (error) {
      setErrors({ submit: 'Gagal mengirim feedback. Silakan coba lagi.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle checkbox changes for issues
  const handleIssueToggle = (
    category: 'videoIssues' | 'audioIssues' | 'subtitleIssues',
    issue: string
  ) => {
    setFormData(prev => ({
      ...prev,
      [category]: prev[category].includes(issue)
        ? prev[category].filter(i => i !== issue)
        : [...prev[category], issue]
    }));
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'Enter' && e.ctrlKey) {
        handleSubmit(e as any);
      }
    };

    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  }, [onClose]);

  return (
    <div className="feedback-overlay">
      <div className="feedback-modal">
        <div className="feedback-header">
          <h2>💬 Feedback Episode</h2>
          <button onClick={onClose} className="feedback-close" title="Close (Esc)">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="feedback-form">
          {/* Episode Information */}
          <div className="feedback-section">
            <h3>📺 Informasi Episode</h3>
            <div className="episode-info-display">
              <div className="info-item">
                <strong>Judul:</strong> {episode.title}
              </div>
              <div className="info-item">
                <strong>URL Streaming:</strong>
                <code className="streaming-url">{episode.streamingUrl.substring(0, 60)}...</code>
              </div>
            </div>
          </div>

          {/* Episode Number Confirmation */}
          <div className="feedback-section">
            <h3>🎯 Konfirmasi Episode</h3>
            <div className="form-group">
              <label htmlFor="episodeNumber">
                Ini episode berapa menurut Anda?
                <span className="required">*</span>
              </label>
              <input
                type="number"
                id="episodeNumber"
                min="1"
                max="2218"
                value={formData.episodeNumber}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  episodeNumber: parseInt(e.target.value) || 0
                }))}
                className={`form-input ${errors.episodeNumber ? 'error' : ''}`}
                required
              />
              {errors.episodeNumber && (
                <span className="error-message">{errors.episodeNumber}</span>
              )}
              <small className="form-help">
                Bantu kami memastikan episode ini sesuai dengan nomor yang benar (1-2218)
              </small>
            </div>

            <div className="accuracy-check">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.isAccurate}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    isAccurate: e.target.checked
                  }))}
                />
                <span className="checkmark"></span>
                Episode ini sudah sesuai dengan nomor yang tertera
              </label>
            </div>
          </div>

          {/* Quality Assessment */}
          <div className="feedback-section">
            <h3>🎬 Kualitas Video</h3>
            <div className="form-group">
              <label htmlFor="quality">Kualitas video yang Anda lihat:</label>
              <select
                id="quality"
                value={formData.quality}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  quality: e.target.value
                }))}
                className="form-select"
              >
                {qualityOptions.map(quality => (
                  <option key={quality} value={quality}>{quality}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Rating kualitas secara keseluruhan:</label>
              <div className="rating-input">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    className={`star-button ${star <= formData.rating ? 'active' : ''}`}
                    onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                    title={`${star} star${star > 1 ? 's' : ''}`}
                  >
                    ⭐
                  </button>
                ))}
                <span className="rating-text">
                  {formData.rating}/5 stars
                </span>
              </div>
            </div>
          </div>

          {/* Issue Reporting */}
          <div className="feedback-section">
            <h3>⚠️ Laporkan Masalah (Optional)</h3>

            {/* Video Issues */}
            <div className="issue-category">
              <h4>🎥 Masalah Video</h4>
              <div className="issue-grid">
                {videoIssueOptions.map(issue => (
                  <label key={issue} className="issue-checkbox">
                    <input
                      type="checkbox"
                      checked={formData.videoIssues.includes(issue)}
                      onChange={() => handleIssueToggle('videoIssues', issue)}
                    />
                    <span className="checkmark"></span>
                    {issue}
                  </label>
                ))}
              </div>
            </div>

            {/* Audio Issues */}
            <div className="issue-category">
              <h4>🔊 Masalah Audio</h4>
              <div className="issue-grid">
                {audioIssueOptions.map(issue => (
                  <label key={issue} className="issue-checkbox">
                    <input
                      type="checkbox"
                      checked={formData.audioIssues.includes(issue)}
                      onChange={() => handleIssueToggle('audioIssues', issue)}
                    />
                    <span className="checkmark"></span>
                    {issue}
                  </label>
                ))}
              </div>
            </div>

            {/* Subtitle Issues */}
            <div className="issue-category">
              <h4>📝 Masalah Subtitle</h4>
              <div className="issue-grid">
                {subtitleIssueOptions.map(issue => (
                  <label key={issue} className="issue-checkbox">
                    <input
                      type="checkbox"
                      checked={formData.subtitleIssues.includes(issue)}
                      onChange={() => handleIssueToggle('subtitleIssues', issue)}
                    />
                    <span className="checkmark"></span>
                    {issue}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Additional Comments */}
          <div className="feedback-section">
            <h3>💭 Komentar Tambahan</h3>
            <div className="form-group">
              <label htmlFor="comment">
                Ada yang ingin Anda sampaikan? (Optional)
              </label>
              <textarea
                id="comment"
                value={formData.comment}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  comment: e.target.value
                }))}
                className="form-textarea"
                placeholder="Ceritakan pengalaman menonton Anda, saran perbaikan, atau hal lain yang ingin disampaikan..."
                rows={4}
                maxLength={1000}
              />
              <div className="textarea-counter">
                {formData.comment.length}/1000 karakter
              </div>
            </div>
          </div>

          {/* Error Display */}
          {errors.submit && (
            <div className="error-banner">
              <span className="error-icon">⚠️</span>
              {errors.submit}
            </div>
          )}

          {/* Form Actions */}
          <div className="feedback-actions">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost"
              disabled={isSubmitting}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="loading-spinner small"></span>
                  Mengirim...
                </>
              ) : (
                <>
                  <span>📤</span>
                  Kirim Feedback
                </>
              )}
            </button>
          </div>

          <div className="feedback-note">
            <p>
              <strong>💡 Tips:</strong> Feedback Anda sangat membantu dalam memperbaiki
              kualitas website dan memastikan episode ditampilkan dengan urutan yang benar.
              Tekan <kbd>Ctrl+Enter</kbd> untuk submit atau <kbd>Esc</kbd> untuk keluar.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};