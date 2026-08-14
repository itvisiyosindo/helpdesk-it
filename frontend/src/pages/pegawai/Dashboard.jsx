import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import TicketForm from '../../components/TicketForm';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';
import { formatDateShort } from '../../utils/constants';

export default function PegawaiDashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [highlightId, setHighlightId] = useState(null);
  const socket = useSocket();
  const navigate = useNavigate();
  const toast = useToast();

  const fetchTickets = useCallback(async function () {
    try {
      const response = await api.get('/tickets');
      setTickets(response.data.tickets);
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(function () {
    fetchTickets();
  }, [fetchTickets]);

  // Socket.IO real-time listeners
  useEffect(function () {
    if (!socket) return;

    function handleTicketUpdated(updatedTicket) {
      setTickets(function (prev) {
        return prev.map(function (t) {
          if (t.id === updatedTicket.id) return updatedTicket;
          return t;
        });
      });
      setHighlightId(updatedTicket.id);
      setTimeout(function () { setHighlightId(null); }, 2000);
      toast.info(
        'Status Tiket Diperbarui',
        'Tiket #' + updatedTicket.id + ' - ' + updatedTicket.judul
      );
    }

    function handleTicketCommented(comment) {
      toast.info(
        'Komentar Baru',
        comment.user?.nama + ' mengomentari tiket #' + comment.ticketId
      );
    }

    socket.on('ticket:updated', handleTicketUpdated);
    socket.on('ticket:commented', handleTicketCommented);

    return function () {
      socket.off('ticket:updated', handleTicketUpdated);
      socket.off('ticket:commented', handleTicketCommented);
    };
  }, [socket, toast]);

  function handleTicketCreated(newTicket) {
    setTickets(function (prev) { return [newTicket, ...prev]; });
    toast.success('Berhasil', 'Tiket pengaduan berhasil dikirim!');
  }

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <Toast toasts={toast.toasts} onClose={toast.removeToast} />

      <div className="page-header">
        <h1 className="page-title">📋 Tiket Saya</h1>
        <button className="btn btn-primary" onClick={function () { setShowForm(true); }}>
          ✏️ Buat Pengaduan Baru
        </button>
      </div>

      {showForm && (
        <TicketForm
          onClose={function () { setShowForm(false); }}
          onCreated={handleTicketCreated}
        />
      )}

      {tickets.length === 0 ? (
        <div className="glass-card">
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">Belum ada tiket</div>
            <div className="empty-state-desc">
              Klik &quot;Buat Pengaduan Baru&quot; untuk membuat tiket pertama Anda.
            </div>
          </div>
        </div>
      ) : (
        <div className="ticket-cards">
          {tickets.map(function (ticket) {
            return (
              <div
                key={ticket.id}
                className={'glass-card ticket-card' + (highlightId === ticket.id ? ' highlight-update' : '')}
                onClick={function () { navigate('/tickets/' + ticket.id); }}
              >
                <div className="ticket-card-header">
                  <div className="ticket-card-title">{ticket.judul}</div>
                  <div className="ticket-card-id">#TK-{String(ticket.id).padStart(4, '0')}</div>
                </div>
                <div className="ticket-card-desc">{ticket.deskripsi}</div>
                <div className="ticket-card-meta">
                  <StatusBadge status={ticket.status} />
                  <PriorityBadge priority={ticket.prioritas} />
                  <span className="meta-item">📁 {ticket.kategori}</span>
                  <span className="meta-item">📅 {formatDateShort(ticket.createdAt)}</span>
                  {ticket._count?.comments > 0 && (
                    <span className="meta-item">💬 {ticket._count.comments}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
