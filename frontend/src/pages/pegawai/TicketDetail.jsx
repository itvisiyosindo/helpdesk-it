import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import CommentSection from '../../components/CommentSection';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';
import { formatDate } from '../../utils/constants';

export default function PegawaiTicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const socket = useSocket();
  const toast = useToast();

  useEffect(function () {
    async function fetchTicket() {
      try {
        const response = await api.get('/tickets/' + id);
        setTicket(response.data.ticket);
      } catch (err) {
        console.error('Failed to fetch ticket:', err);
        if (err.response?.status === 403 || err.response?.status === 404) {
          navigate('/dashboard', { replace: true });
        }
      } finally {
        setLoading(false);
      }
    }
    fetchTicket();
  }, [id, navigate]);

  // Real-time updates
  useEffect(function () {
    if (!socket) return;

    function handleTicketUpdated(updatedTicket) {
      if (updatedTicket.id === parseInt(id)) {
        setTicket(function (prev) {
          if (!prev) return prev;
          return { ...prev, ...updatedTicket };
        });
        toast.info('Status Diperbarui', 'Status tiket telah berubah.');
      }
    }

    function handleTicketCommented(comment) {
      if (comment.ticketId === parseInt(id)) {
        setTicket(function (prev) {
          if (!prev) return prev;
          return { ...prev, comments: [...(prev.comments || []), comment] };
        });
      }
    }

    socket.on('ticket:updated', handleTicketUpdated);
    socket.on('ticket:commented', handleTicketCommented);

    return function () {
      socket.off('ticket:updated', handleTicketUpdated);
      socket.off('ticket:commented', handleTicketCommented);
    };
  }, [socket, id, toast]);

  function handleCommentAdded(comment) {
    setTicket(function (prev) {
      if (!prev) return prev;
      return { ...prev, comments: [...(prev.comments || []), comment] };
    });
  }

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loading-spinner" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <div className="empty-state-title">Tiket tidak ditemukan</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Toast toasts={toast.toasts} onClose={toast.removeToast} />

      <div className="page-header">
        <div>
          <button className="btn btn-ghost" onClick={function () { navigate('/dashboard'); }} style={{ marginBottom: 'var(--space-sm)' }}>
            ← Kembali
          </button>
          <h1 className="page-title">
            #{String(ticket.id).padStart(4, '0')} — {ticket.judul}
          </h1>
        </div>
      </div>

      <div className="ticket-detail">
        <div className="ticket-info-section">
          <div className="glass-card" style={{ padding: 'var(--space-lg)' }}>
            <h3 style={{ marginBottom: 'var(--space-md)' }}>Detail Tiket</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <div className="ticket-info-row">
                <span className="ticket-info-label">Status</span>
                <span className="ticket-info-value"><StatusBadge status={ticket.status} /></span>
              </div>
              <div className="ticket-info-row">
                <span className="ticket-info-label">Prioritas</span>
                <span className="ticket-info-value"><PriorityBadge priority={ticket.prioritas} /></span>
              </div>
              <div className="ticket-info-row">
                <span className="ticket-info-label">Kategori</span>
                <span className="ticket-info-value">{ticket.kategori}</span>
              </div>
              <div className="ticket-info-row">
                <span className="ticket-info-label">Dibuat</span>
                <span className="ticket-info-value">{formatDate(ticket.createdAt)}</span>
              </div>
              <div className="ticket-info-row">
                <span className="ticket-info-label">Diperbarui</span>
                <span className="ticket-info-value">{formatDate(ticket.updatedAt)}</span>
              </div>
              {ticket.assignee && (
                <div className="ticket-info-row">
                  <span className="ticket-info-label">Ditangani oleh</span>
                  <span className="ticket-info-value">{ticket.assignee.nama}</span>
                </div>
              )}
            </div>
          </div>

          <div className="glass-card" style={{ padding: 'var(--space-lg)' }}>
            <h3 style={{ marginBottom: 'var(--space-md)' }}>Deskripsi</h3>
            <div className="ticket-description">{ticket.deskripsi}</div>
          </div>

          {ticket.attachments && ticket.attachments.length > 0 && (
            <div className="glass-card" style={{ padding: 'var(--space-lg)' }}>
              <h3 style={{ marginBottom: 'var(--space-md)' }}>📎 Lampiran</h3>
              <div className="attachments-list">
                {ticket.attachments.map(function (att) {
                  const baseUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
                  return (
                    <a
                      key={att.id}
                      href={baseUrl + att.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="attachment-item"
                    >
                      📄 {att.fileUrl.split('/').pop()}
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="glass-card" style={{ padding: 'var(--space-lg)', height: 'fit-content' }}>
          <CommentSection
            ticketId={ticket.id}
            comments={ticket.comments}
            onCommentAdded={handleCommentAdded}
          />
        </div>
      </div>
    </div>
  );
}
