import { useState } from 'react';
import { KATEGORI_OPTIONS, PRIORITAS_OPTIONS } from '../utils/constants';
import api from '../api/axios';

export default function TicketForm({ onClose, onCreated }) {
  const [form, setForm] = useState({
    judul: '',
    deskripsi: '',
    kategori: '',
    prioritas: 'sedang',
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleChange(field, value) {
    setForm(function (prev) { return { ...prev, [field]: value }; });
  }

  function handleFileChange(e) {
    setFiles(Array.from(e.target.files));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.judul.trim()) {
      setError('Judul wajib diisi.');
      return;
    }
    if (!form.deskripsi.trim()) {
      setError('Deskripsi wajib diisi.');
      return;
    }
    if (!form.kategori) {
      setError('Kategori wajib dipilih.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('judul', form.judul);
      formData.append('deskripsi', form.deskripsi);
      formData.append('kategori', form.kategori);
      formData.append('prioritas', form.prioritas);

      files.forEach(function (file) {
        formData.append('attachments', file);
      });

      const response = await api.post('/tickets', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (onCreated) onCreated(response.data.ticket);
      if (onClose) onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal membuat tiket.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={function (e) { e.stopPropagation(); }}>
        <div className="modal-header">
          <h2 className="modal-title">Buat Pengaduan Baru</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label className="form-label">Judul Pengaduan *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Contoh: Laptop tidak bisa connect WiFi"
              value={form.judul}
              onChange={function (e) { handleChange('judul', e.target.value); }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Deskripsi *</label>
            <textarea
              className="form-textarea"
              placeholder="Jelaskan masalah yang Anda alami secara detail..."
              value={form.deskripsi}
              onChange={function (e) { handleChange('deskripsi', e.target.value); }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div className="form-group">
              <label className="form-label">Kategori *</label>
              <select
                className="form-select"
                value={form.kategori}
                onChange={function (e) { handleChange('kategori', e.target.value); }}
              >
                <option value="">Pilih Kategori</option>
                {KATEGORI_OPTIONS.map(function (opt) {
                  return <option key={opt.value} value={opt.value}>{opt.label}</option>;
                })}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Prioritas</label>
              <select
                className="form-select"
                value={form.prioritas}
                onChange={function (e) { handleChange('prioritas', e.target.value); }}
              >
                {PRIORITAS_OPTIONS.map(function (opt) {
                  return <option key={opt.value} value={opt.value}>{opt.label}</option>;
                })}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Lampiran (Opsional)</label>
            <input
              type="file"
              className="form-input"
              multiple
              accept="image/*,.pdf,.doc,.docx,.xlsx,.txt"
              onChange={handleFileChange}
              style={{ padding: '0.5rem' }}
            />
            {files.length > 0 && (
              <div className="text-xs text-muted" style={{ marginTop: '0.25rem' }}>
                {files.length} file dipilih
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
            {loading ? (
              <><span className="loading-spinner" /> Mengirim...</>
            ) : (
              '📩 Kirim Pengaduan'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
