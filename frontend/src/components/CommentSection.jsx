import { useState, useRef, useEffect } from 'react';
import api from '../api/axios';
import { getInitials, formatDate } from '../utils/constants';

export default function CommentSection({ ticketId, comments, onCommentAdded }) {
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  useEffect(function () {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [comments]);

  console.log(listRef, "komen")

  async function handleSubmit(e) {
    e.preventDefault();
    if (!commentText.trim()) return;

    setLoading(true);
    try {
      const response = await api.post('/tickets/' + ticketId + '/comments', {
        isiKomentar: commentText,
      });
      setCommentText('');
      if (onCommentAdded) onCommentAdded(response.data.comment);
    } catch (err) {
      console.error('Failed to add comment:', err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="comments-section">
      <div className="comments-header">
        💬 Komentar ({comments ? comments.length : 0})
      </div>

      <div className="comments-list" ref={listRef}>
        {(!comments || comments.length === 0) ? (
          <div className="empty-state" style={{ padding: 'var(--space-lg)' }}>
            <div className="empty-state-icon">💬</div>
            <div className="empty-state-desc">Belum ada komentar</div>
          </div>
        ) : (
          comments.map(function (comment) {
            return (
              <div key={comment.id} className="comment-item">
                <div className={'comment-avatar ' + (comment.user?.role === 'admin' ? 'admin' : 'pegawai')}>
                  {getInitials(comment.user?.nama)}
                </div>
                <div className="comment-body">
                  <div className="comment-author">
                    {comment.user?.nama}
                    <span className="comment-role">
                      ({comment.user?.role === 'admin' ? 'IT Staff' : 'Pegawai'})
                    </span>
                  </div>
                  <div className="comment-text">{comment.isiKomentar}</div>
                  <div className="comment-time">{formatDate(comment.createdAt)}</div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="form-input"
          placeholder="Tulis komentar..."
          value={commentText}
          onChange={function (e) { setCommentText(e.target.value); }}
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !commentText.trim()}>
          {loading ? <span className="loading-spinner" /> : 'Kirim'}
        </button>
      </form>
    </div>
  );
}
