import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import FilterBar from '../../components/FilterBar';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';
import { formatDateShort } from '../../utils/constants';

function getMonday(d) {
  var date = new Date(d);
  var day = date.getDay();
  var diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  var yyyy = date.getFullYear();
  var mm = String(date.getMonth() + 1).padStart(2, '0');
  var dd = String(date.getDate()).padStart(2, '0');
  return yyyy + '-' + mm + '-' + dd;
}

export default function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({ total: 0, baru: 0, diproses: 0, selesai: 0, baruHariIni: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [adminUsers, setAdminUsers] = useState([]);
  const [highlightIds, setHighlightIds] = useState([]);
  const [sortField, setSortField] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [exportWeek, setExportWeek] = useState(getMonday(new Date()));
  const [exporting, setExporting] = useState(false);
  const socket = useSocket();
  const navigate = useNavigate();
  const toast = useToast();

  const fetchTickets = useCallback(async function () {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.kategori) params.kategori = filters.kategori;
      if (filters.prioritas) params.prioritas = filters.prioritas;
      if (filters.assigned_to) params.assigned_to = filters.assigned_to;
      if (filters.search) params.search = filters.search;
      params.limit = 100;

      const response = await api.get('/tickets', { params });
      setTickets(response.data.tickets);
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async function () {
    try {
      const response = await api.get('/tickets/stats');
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  }, []);

  const fetchAdminUsers = useCallback(async function () {
    try {
      const response = await api.get('/auth/admin-users');
      setAdminUsers(response.data.users);
    } catch (err) {
      console.error('Failed to fetch admin users:', err);
    }
  }, []);

  useEffect(function () {
    fetchTickets();
    fetchStats();
    fetchAdminUsers();
  }, [fetchTickets, fetchStats, fetchAdminUsers]);

  // Socket.IO real-time listeners
  useEffect(function () {
    if (!socket) return;

    function handleTicketCreated(newTicket) {
      setTickets(function (prev) { return [newTicket, ...prev]; });
      setHighlightIds(function (prev) { return [...prev, newTicket.id]; });
      setTimeout(function () {
        setHighlightIds(function (prev) { return prev.filter(function (id) { return id !== newTicket.id; }); });
      }, 3000);
      fetchStats();
      toast.info(
        '🎫 Tiket Baru Masuk!',
        newTicket.user?.nama + ': ' + newTicket.judul
      );
    }

    function handleTicketUpdated(updatedTicket) {
      setTickets(function (prev) {
        return prev.map(function (t) {
          if (t.id === updatedTicket.id) return updatedTicket;
          return t;
        });
      });
      fetchStats();
    }

    function handleTicketCommented(comment) {
      toast.info(
        '💬 Komentar Baru',
        comment.user?.nama + ' mengomentari tiket #' + comment.ticketId
      );
    }

    socket.on('ticket:created', handleTicketCreated);
    socket.on('ticket:updated', handleTicketUpdated);
    socket.on('ticket:commented', handleTicketCommented);

    return function () {
      socket.off('ticket:created', handleTicketCreated);
      socket.off('ticket:updated', handleTicketUpdated);
      socket.off('ticket:commented', handleTicketCommented);
    };
  }, [socket, toast, fetchStats]);

  function handleSort(field) {
    if (sortField === field) {
      setSortDir(function (prev) { return prev === 'asc' ? 'desc' : 'asc'; });
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  }

  function getSortedTickets() {
    return [...tickets].sort(function (a, b) {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === 'createdAt' || sortField === 'updatedAt') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }

  function getSortIcon(field) {
    if (sortField !== field) return ' ↕';
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  }

  async function handleExport() {
    if (!exportWeek) {
      toast.warning('Pilih Minggu', 'Silakan pilih minggu yang ingin diekspor.');
      return;
    }
    setExporting(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('token');
      const response = await fetch(apiUrl + '/tickets/export?weekStart=' + exportWeek, {
        headers: { Authorization: 'Bearer ' + token },
      });
      if (!response.ok) throw new Error('Export gagal');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Rekap_Laporan_Mingguan_' + exportWeek + '.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Berhasil', 'Laporan berhasil diunduh!');
    } catch (err) {
      console.error('Export error:', err);
      toast.error('Gagal', 'Gagal mengekspor laporan.');
    } finally {
      setExporting(false);
    }
  }

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loading-spinner" />
      </div>
    );
  }

  const sortedTickets = getSortedTickets();

  return (
    <div className="page-container">
      <Toast toasts={toast.toasts} onClose={toast.removeToast} />

      <div className="page-header">
        <h1 className="page-title">📊 Dashboard Admin</h1>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-total">
          <div className="stat-label">Total Tiket</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card stat-baru">
          <div className="stat-label">Tiket Baru</div>
          <div className="stat-value">{stats.baru}</div>
        </div>
        <div className="stat-card stat-diproses">
          <div className="stat-label">Sedang Diproses</div>
          <div className="stat-value">{stats.diproses}</div>
        </div>
        <div className="stat-card stat-selesai">
          <div className="stat-label">Selesai</div>
          <div className="stat-value">{stats.selesai}</div>
        </div>
      </div>

      {/* Filters */}
      <FilterBar
        filters={filters}
        onChange={setFilters}
        adminUsers={adminUsers}
      />

      {/* Export Section */}
      <div className="glass-card" style={{ padding: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>📥 Export Rekap Mingguan:</span>
        <input
          type="date"
          className="form-input"
          value={exportWeek}
          onChange={function (e) { setExportWeek(e.target.value); }}
          style={{ maxWidth: '200px' }}
        />
        <button
          className="btn btn-primary btn-sm"
          onClick={handleExport}
          disabled={exporting}
        >
          {exporting ? (
            <><span className="loading-spinner" /> Mengunduh...</>
          ) : (
            '📥 Export Excel'
          )}
        </button>
        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          Pilih tanggal Senin (awal minggu) — laporan akan mencakup 7 hari
        </span>
      </div>

      {/* Tickets Table */}
      <div className="glass-card" style={{ overflow: 'auto' }}>
        {sortedTickets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-title">Tidak ada tiket</div>
            <div className="empty-state-desc">Belum ada tiket yang sesuai filter.</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th onClick={function () { handleSort('id'); }}>ID{getSortIcon('id')}</th>
                <th onClick={function () { handleSort('judul'); }}>Judul{getSortIcon('judul')}</th>
                <th>Pembuat</th>
                <th onClick={function () { handleSort('kategori'); }}>Kategori{getSortIcon('kategori')}</th>
                <th onClick={function () { handleSort('prioritas'); }}>Prioritas{getSortIcon('prioritas')}</th>
                <th onClick={function () { handleSort('status'); }}>Status{getSortIcon('status')}</th>
                <th>Ditugaskan</th>
                <th onClick={function () { handleSort('createdAt'); }}>Tanggal{getSortIcon('createdAt')}</th>
                <th>💬</th>
              </tr>
            </thead>
            <tbody>
              {sortedTickets.map(function (ticket) {
                return (
                  <tr
                    key={ticket.id}
                    className={highlightIds.includes(ticket.id) ? 'highlight-new' : ''}
                    onClick={function () { navigate('/admin/tickets/' + ticket.id); }}
                  >
                    <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      #TK-{String(ticket.id).padStart(4, '0')}
                    </td>
                    <td style={{ maxWidth: '250px' }}>
                      <div style={{ fontWeight: 500, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {ticket.judul}
                      </div>
                    </td>
                    <td>{ticket.user?.nama}</td>
                    <td>{ticket.kategori}</td>
                    <td><PriorityBadge priority={ticket.prioritas} /></td>
                    <td><StatusBadge status={ticket.status} /></td>
                    <td style={{ color: ticket.assignee ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}>
                      {ticket.assignee?.nama || '—'}
                    </td>
                    <td>{formatDateShort(ticket.createdAt)}</td>
                    <td>{ticket._count?.comments || 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
